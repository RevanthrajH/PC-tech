const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Get or create cart for user or guest session
 */
async function getOrCreateCart(userId, sessionId) {
  if (userId) {
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } }
    });
    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: { items: { include: { product: true } } }
      });
    }
    return cart;
  } else if (sessionId) {
    let cart = await prisma.cart.findUnique({
      where: { sessionId },
      include: { items: { include: { product: true } } }
    });
    if (!cart) {
      cart = await prisma.cart.create({
        data: { sessionId },
        include: { items: { include: { product: true } } }
      });
    }
    return cart;
  }
  return null;
}

// GET /api/cart
async function getCart(req, res) {
  try {
    const userId = req.user ? req.user.id : null;
    const sessionId = req.headers['x-guest-session-id'] || null;

    if (!userId && !sessionId) {
      return res.json({ status: 'SUCCESS', cart: null, items: [] });
    }

    const cart = await getOrCreateCart(userId, sessionId);
    return res.json({ status: 'SUCCESS', cart, items: cart ? cart.items : [] });
  } catch (error) {
    console.error('Get Cart Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to retrieve cart', error: error.message });
  }
}

// POST /api/cart/items
async function addToCart(req, res) {
  try {
    const { productId, quantity = 1 } = req.body;
    const userId = req.user ? req.user.id : null;
    const sessionId = req.headers['x-guest-session-id'] || `guest-${Date.now()}`;

    if (!productId) {
      return res.status(400).json({ status: 'ERROR', message: 'productId is required' });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ status: 'ERROR', message: 'Product not found' });
    }

    const cart = await getOrCreateCart(userId, sessionId);

    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId
        }
      }
    });

    let cartItem;
    if (existingItem) {
      cartItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
        include: { product: true }
      });
    } else {
      cartItem = await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity
        },
        include: { product: true }
      });
    }

    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: { items: { include: { product: true } } }
    });

    return res.status(200).json({
      status: 'SUCCESS',
      message: 'Item added to cart in PostgreSQL',
      cartItem,
      items: updatedCart.items
    });
  } catch (error) {
    console.error('Add to Cart Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to add item to cart', error: error.message });
  }
}

// PUT /api/cart/items/:id
async function updateCartItem(req, res) {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id } });
      return res.json({ status: 'SUCCESS', message: 'Item removed from cart' });
    }

    const updatedItem = await prisma.cartItem.update({
      where: { id },
      data: { quantity: parseInt(quantity, 10) },
      include: { product: true }
    });

    return res.json({ status: 'SUCCESS', message: 'Cart item updated', cartItem: updatedItem });
  } catch (error) {
    console.error('Update Cart Item Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to update cart item', error: error.message });
  }
}

// DELETE /api/cart/items/:id
async function removeFromCart(req, res) {
  try {
    const { id } = req.params;
    await prisma.cartItem.delete({ where: { id } });
    return res.json({ status: 'SUCCESS', message: 'Item removed from cart' });
  } catch (error) {
    console.error('Remove Cart Item Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to remove cart item', error: error.message });
  }
}

// DELETE /api/cart
async function clearCart(req, res) {
  try {
    const userId = req.user ? req.user.id : null;
    const sessionId = req.headers['x-guest-session-id'] || null;

    let cart;
    if (userId) {
      cart = await prisma.cart.findUnique({ where: { userId } });
    } else if (sessionId) {
      cart = await prisma.cart.findUnique({ where: { sessionId } });
    }

    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }

    return res.json({ status: 'SUCCESS', message: 'Cart cleared successfully' });
  } catch (error) {
    console.error('Clear Cart Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to clear cart', error: error.message });
  }
}

// POST /api/cart/sync
async function syncCart(req, res) {
  try {
    const { items } = req.body;
    const userId = req.user ? req.user.id : null;

    if (!userId || !Array.isArray(items)) {
      return res.status(400).json({ status: 'ERROR', message: 'User must be authenticated to sync cart' });
    }

    const cart = await getOrCreateCart(userId, null);

    for (const item of items) {
      if (item.product && item.product.id) {
        const prodId = item.product.id;
        // Ignore custom build synthetic IDs
        if (prodId.startsWith('build-')) continue;

        const existing = await prisma.cartItem.findUnique({
          where: {
            cartId_productId: {
              cartId: cart.id,
              productId: prodId
            }
          }
        });

        if (existing) {
          await prisma.cartItem.update({
            where: { id: existing.id },
            data: { quantity: existing.quantity + (item.quantity || 1) }
          });
        } else {
          await prisma.cartItem.create({
            data: {
              cartId: cart.id,
              productId: prodId,
              quantity: item.quantity || 1
            }
          });
        }
      }
    }

    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: { items: { include: { product: true } } }
    });

    return res.json({ status: 'SUCCESS', cart: updatedCart, items: updatedCart.items });
  } catch (error) {
    console.error('Sync Cart Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to sync cart', error: error.message });
  }
}

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  syncCart
};
