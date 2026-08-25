const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function getProducts(req, res) {
  try {
    const { category, brand, isFeatured, isTrending, minPrice, maxPrice, search } = req.query;

    const where = {};
    if (category && category !== 'All') where.category = String(category).toUpperCase();
    if (brand && brand !== 'All') where.brand = { contains: String(brand), mode: 'insensitive' };
    if (isFeatured === 'true') where.isFeatured = true;
    if (isTrending === 'true') where.isTrending = true;

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { brand: { contains: String(search), mode: 'insensitive' } }
      ];
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    res.json({ count: products.length, products });
  } catch (error) {
    console.error('Get Products Error:', error);
    res.status(500).json({ message: 'Failed to fetch products', error: error.message });
  }
}

async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching product' });
  }
}

async function createProduct(req, res) {
  try {
    const { name, brand, category, price, image, specs, stock, isFeatured, isTrending } = req.body;
    
    let specsObj = specs;
    if (typeof specs === 'string') {
      try { specsObj = JSON.parse(specs); } catch (e) { specsObj = { details: specs }; }
    }

    const product = await prisma.product.create({
      data: {
        name,
        brand,
        category: String(category).toUpperCase(),
        price: parseFloat(price),
        image: image || "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500",
        specs: specsObj || {},
        stock: stock ? parseInt(stock) : 50,
        isFeatured: Boolean(isFeatured),
        isTrending: Boolean(isTrending)
      }
    });
    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create product', error: error.message });
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const data = { ...req.body };
    if (data.price) data.price = parseFloat(data.price);
    if (data.category) data.category = String(data.category).toUpperCase();
    if (data.specs && typeof data.specs === 'string') {
      try { data.specs = JSON.parse(data.specs); } catch (e) { data.specs = { details: data.specs }; }
    }

    const product = await prisma.product.update({
      where: { id },
      data
    });
    res.json({ message: 'Product updated', product });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update product', error: error.message });
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { id } });
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete product' });
  }
}

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
