/**
 * AI Executive Business Advisor Engine
 * Strictly database-grounded analysis of PostgreSQL records.
 * Zero external predictive market guessing or hallucinated numbers.
 */

// Helper to format currency
const formatInr = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;

/**
 * 1. Executive Summary & Store Performance
 */
async function generateExecutiveSummary(prisma) {
  try {
    const totalUsers = await prisma.user.count();
    const products = await prisma.product.findMany();
    const totalOrders = await prisma.order.count();

    const completedOrders = await prisma.order.findMany({
      where: {
        status: { not: 'CANCELLED' },
        paymentStatus: 'PAID'
      },
      include: {
        items: { include: { product: true } }
      }
    });

    const totalRevenue = completedOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const averageOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;

    // Item sales aggregation
    const productSalesMap = {};
    const categorySalesMap = {};
    const brandSalesMap = {};

    completedOrders.forEach(order => {
      order.items.forEach(item => {
        const prod = item.product;
        if (!prod) return;

        const qty = Number(item.quantity || 1);
        const itemRev = Number(item.price || 0) * qty;

        // Product level
        if (!productSalesMap[prod.id]) {
          productSalesMap[prod.id] = { id: prod.id, name: prod.name, brand: prod.brand, category: prod.category, unitsSold: 0, revenue: 0, stock: prod.stock };
        }
        productSalesMap[prod.id].unitsSold += qty;
        productSalesMap[prod.id].revenue += itemRev;

        // Category level
        categorySalesMap[prod.category] = (categorySalesMap[prod.category] || 0) + itemRev;

        // Brand level
        brandSalesMap[prod.brand] = (brandSalesMap[prod.brand] || 0) + itemRev;
      });
    });

    const sortedProducts = Object.values(productSalesMap).sort((a, b) => b.unitsSold - a.unitsSold);
    const bestSellingProduct = sortedProducts.length > 0 ? sortedProducts[0].name : 'Insufficient data available.';

    const topCategoryEntry = Object.entries(categorySalesMap).sort((a, b) => b[1] - a[1])[0];
    const bestCategory = topCategoryEntry ? topCategoryEntry[0] : 'Insufficient data available.';

    // Low stock (< 10) & Out of stock (0)
    const lowStockList = products.filter(p => p.stock > 0 && p.stock <= 10);
    const outOfStockList = products.filter(p => p.stock === 0);

    // Slow moving / Zero sales
    const soldProductIds = new Set(Object.keys(productSalesMap));
    const zeroSaleProducts = products.filter(p => !soldProductIds.has(p.id));
    const slowMovers = zeroSaleProducts.slice(0, 5).map(p => ({
      name: p.name,
      stock: p.stock,
      category: p.category,
      price: Number(p.price)
    }));

    // Actionable Recommendations based strictly on DB state
    const recommendations = [];

    if (lowStockList.length > 0) {
      recommendations.push(`Priority Restock Alert: ${lowStockList.length} product(s) have critical stock levels (<= 10 units), including ${lowStockList[0].name}.`);
    }

    if (outOfStockList.length > 0) {
      recommendations.push(`Inventory Shortage: ${outOfStockList.length} item(s) are completely out of stock. Immediate supplier replenishment recommended.`);
    }

    if (zeroSaleProducts.length > 0) {
      recommendations.push(`Merchandising Opportunity: ${zeroSaleProducts.length} product(s) have recorded zero sales. Consider spotlighting ${zeroSaleProducts[0].name} in featured banners or bundled builds.`);
    }

    if (completedOrders.length === 0) {
      recommendations.push(`Store Initialization: No completed orders recorded in database. Promote high-demand components (CPUs & GPUs) through launch coupons.`);
    } else {
      recommendations.push(`Revenue Driver: ${bestCategory} is currently your top-grossing category (${formatInr(topCategoryEntry ? topCategoryEntry[1] : 0)} generated).`);
    }

    return {
      storePerformance: {
        totalRevenue: completedOrders.length > 0 ? totalRevenue : null,
        formattedRevenue: completedOrders.length > 0 ? formatInr(totalRevenue) : 'Insufficient data available.',
        totalOrders,
        completedOrdersCount: completedOrders.length,
        averageOrderValue: completedOrders.length > 0 ? averageOrderValue : null,
        formattedAov: completedOrders.length > 0 ? formatInr(averageOrderValue) : 'Insufficient data available.',
        totalCustomers: totalUsers,
        totalProducts: products.length
      },
      bestSellingProduct,
      bestCategory,
      lowStockProductsCount: lowStockList.length,
      outOfStockProductsCount: outOfStockList.length,
      slowSaleProductsCount: zeroSaleProducts.length,
      slowMovers,
      recommendations,
      hasOrderData: completedOrders.length > 0
    };
  } catch (error) {
    console.error('generateExecutiveSummary Error:', error);
    throw error;
  }
}

/**
 * 2. Most-Selling Products Analysis
 */
async function getBestSellers(prisma) {
  try {
    const completedOrders = await prisma.order.findMany({
      where: { status: { not: 'CANCELLED' }, paymentStatus: 'PAID' },
      include: { items: { include: { product: true } } }
    });

    if (completedOrders.length === 0) {
      return {
        message: 'Insufficient data available.',
        topProducts: [],
        topGpu: 'Insufficient data available.',
        topCpu: 'Insufficient data available.',
        topCategory: 'Insufficient data available.',
        topRevenueProduct: 'Insufficient data available.'
      };
    }

    const prodMap = {};
    completedOrders.forEach(o => {
      o.items.forEach(item => {
        if (!item.product) return;
        const pid = item.product.id;
        if (!prodMap[pid]) {
          prodMap[pid] = {
            id: pid,
            name: item.product.name,
            brand: item.product.brand,
            category: item.product.category,
            image: item.product.image,
            price: Number(item.product.price),
            stock: item.product.stock,
            unitsSold: 0,
            revenue: 0
          };
        }
        prodMap[pid].unitsSold += Number(item.quantity || 1);
        prodMap[pid].revenue += Number(item.price || 0) * Number(item.quantity || 1);
      });
    });

    const allSold = Object.values(prodMap);
    const sortedByUnits = [...allSold].sort((a, b) => b.unitsSold - a.unitsSold);
    const sortedByRevenue = [...allSold].sort((a, b) => b.revenue - a.revenue);

    const topGpu = sortedByUnits.find(p => p.category === 'GPU');
    const topCpu = sortedByUnits.find(p => p.category === 'CPU');

    return {
      topProducts: sortedByUnits.slice(0, 10),
      topRevenueProduct: sortedByRevenue[0] || null,
      topGpu: topGpu ? `${topGpu.name} (${topGpu.unitsSold} units sold)` : 'Insufficient data available.',
      topCpu: topCpu ? `${topCpu.name} (${topCpu.unitsSold} units sold)` : 'Insufficient data available.'
    };
  } catch (error) {
    console.error('getBestSellers Error:', error);
    throw error;
  }
}

/**
 * 3. Products That Are Not Selling & Inventory Velocity
 */
async function getSlowMovingProducts(prisma) {
  try {
    const products = await prisma.product.findMany();
    const completedOrders = await prisma.order.findMany({
      where: { status: { not: 'CANCELLED' }, paymentStatus: 'PAID' },
      include: { items: true }
    });

    const soldCountMap = {};
    completedOrders.forEach(o => {
      o.items.forEach(it => {
        soldCountMap[it.productId] = (soldCountMap[it.productId] || 0) + Number(it.quantity || 1);
      });
    });

    const zeroSales = [];
    const highStockLowSales = [];

    products.forEach(p => {
      const sold = soldCountMap[p.id] || 0;
      if (sold === 0) {
        zeroSales.push({
          id: p.id,
          name: p.name,
          brand: p.brand,
          category: p.category,
          stock: p.stock,
          price: Number(p.price),
          unitsSold: 0,
          advice: `Has ${p.stock} units in inventory with 0 recorded purchases. Feature in store banner or include in budget PC builder presets.`
        });
      } else if (p.stock >= 20 && sold <= 2) {
        highStockLowSales.push({
          id: p.id,
          name: p.name,
          brand: p.brand,
          category: p.category,
          stock: p.stock,
          price: Number(p.price),
          unitsSold: sold,
          advice: `High inventory (${p.stock} units) relative to sales (${sold} sold). Consider featuring in a promotional bundle.`
        });
      }
    });

    return {
      zeroSalesCount: zeroSales.length,
      zeroSales: zeroSales.slice(0, 10),
      highStockLowSalesCount: highStockLowSales.length,
      highStockLowSales: highStockLowSales.slice(0, 10)
    };
  } catch (error) {
    console.error('getSlowMovingProducts Error:', error);
    throw error;
  }
}

/**
 * 4. Inventory Stock Health & Restock Suggestions
 */
async function getInventoryInsights(prisma) {
  try {
    const products = await prisma.product.findMany({ orderBy: { stock: 'asc' } });

    const outOfStock = products.filter(p => p.stock === 0);
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= 10);
    const healthyStock = products.filter(p => p.stock > 10 && p.stock <= 50);
    const highStock = products.filter(p => p.stock > 50);

    const totalStockUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const totalValuation = products.reduce((sum, p) => sum + (Number(p.price) * p.stock), 0);

    const restockRecommendations = lowStock.concat(outOfStock).map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      brand: p.brand,
      currentStock: p.stock,
      unitPrice: Number(p.price),
      action: p.stock === 0 ? 'CRITICAL_RESTOCK' : 'RECOMMENDED_RESTOCK',
      targetRestockQuantity: 30
    }));

    return {
      totalSKUs: products.length,
      totalStockUnits,
      totalValuation,
      formattedValuation: formatInr(totalValuation),
      outOfStockCount: outOfStock.length,
      lowStockCount: lowStock.length,
      healthyStockCount: healthyStock.length,
      highStockCount: highStock.length,
      outOfStock: outOfStock.slice(0, 10),
      lowStock: lowStock.slice(0, 10),
      highStock: highStock.slice(0, 10),
      restockRecommendations
    };
  } catch (error) {
    console.error('getInventoryInsights Error:', error);
    throw error;
  }
}

/**
 * 5. Sales & Orders Analysis
 */
async function getSalesInsights(prisma) {
  try {
    const orders = await prisma.order.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' }
    });

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const completed = orders.filter(o => o.status !== 'CANCELLED' && o.paymentStatus === 'PAID');
    const cancelled = orders.filter(o => o.status === 'CANCELLED');
    const pending = orders.filter(o => o.status === 'PENDING' || o.status === 'PROCESSING');

    const totalRevenue = completed.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const todayOrders = completed.filter(o => new Date(o.createdAt) >= startOfToday);
    const todayRevenue = todayOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const monthOrders = completed.filter(o => new Date(o.createdAt) >= startOfMonth);
    const monthRevenue = monthOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    // Category breakdown
    const categoryRev = {};
    // Brand breakdown
    const brandRev = {};

    completed.forEach(o => {
      o.items.forEach(it => {
        if (!it.product) return;
        const total = Number(it.price || 0) * Number(it.quantity || 1);
        categoryRev[it.product.category] = (categoryRev[it.product.category] || 0) + total;
        brandRev[it.product.brand] = (brandRev[it.product.brand] || 0) + total;
      });
    });

    const topCategory = Object.entries(categoryRev).sort((a, b) => b[1] - a[1])[0];
    const topBrand = Object.entries(brandRev).sort((a, b) => b[1] - a[1])[0];

    return {
      totalOrders: orders.length,
      completedOrders: completed.length,
      cancelledOrders: cancelled.length,
      pendingOrders: pending.length,
      totalRevenue,
      formattedRevenue: completed.length > 0 ? formatInr(totalRevenue) : 'Insufficient data available.',
      todayOrdersCount: todayOrders.length,
      todayRevenue,
      formattedTodayRevenue: formatInr(todayRevenue),
      monthOrdersCount: monthOrders.length,
      monthRevenue,
      formattedMonthRevenue: formatInr(monthRevenue),
      topCategoryName: topCategory ? topCategory[0] : 'Insufficient data available.',
      topCategoryRevenue: topCategory ? formatInr(topCategory[1]) : 'Insufficient data available.',
      topBrandName: topBrand ? topBrand[0] : 'Insufficient data available.',
      topBrandRevenue: topBrand ? formatInr(topBrand[1]) : 'Insufficient data available.'
    };
  } catch (error) {
    console.error('getSalesInsights Error:', error);
    throw error;
  }
}

/**
 * 6. Customer Behavior Insights
 */
async function getCustomerInsights(prisma) {
  try {
    const totalUsers = await prisma.user.count();
    const savedBuilds = await prisma.savedBuild.findMany();
    const userOrderGroups = await prisma.order.groupBy({
      by: ['userId'],
      where: { status: { not: 'CANCELLED' }, paymentStatus: 'PAID' },
      _count: { id: true },
      _sum: { totalAmount: true }
    });

    const totalCustomersWithOrders = userOrderGroups.length;
    const returningCustomers = userOrderGroups.filter(u => u._count.id >= 2).length;
    const repeatRate = totalCustomersWithOrders > 0
      ? Number(((returningCustomers / totalCustomersWithOrders) * 100).toFixed(1))
      : 0;

    // Saved build purposes
    const purposeMap = {};
    savedBuilds.forEach(b => {
      const p = b.purpose || 'Custom Build';
      purposeMap[p] = (purposeMap[p] || 0) + 1;
    });

    const popularPurposes = Object.entries(purposeMap).map(([purpose, count]) => ({ purpose, count }));

    return {
      totalUsers,
      totalCustomersWithOrders,
      returningCustomers,
      repeatCustomerRatePercent: repeatRate,
      savedBuildsCount: savedBuilds.length,
      popularPurposes,
      message: totalCustomersWithOrders === 0 ? 'Insufficient data available.' : null
    };
  } catch (error) {
    console.error('getCustomerInsights Error:', error);
    throw error;
  }
}

/**
 * 7. Product Bundle Opportunities (Items Bought Together)
 */
async function getProductBundleInsights(prisma) {
  try {
    const multiItemOrders = await prisma.order.findMany({
      where: {
        status: { not: 'CANCELLED' },
        paymentStatus: 'PAID',
        items: { some: {} }
      },
      include: { items: { include: { product: true } } }
    });

    const pairCounts = {};

    multiItemOrders.forEach(order => {
      const prods = order.items.map(i => i.product).filter(Boolean);
      for (let i = 0; i < prods.length; i++) {
        for (let j = i + 1; j < prods.length; j++) {
          const key = [prods[i].name, prods[j].name].sort().join(' + ');
          pairCounts[key] = (pairCounts[key] || 0) + 1;
        }
      }
    });

    const sortedPairs = Object.entries(pairCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([pair, count]) => ({
        combination: pair,
        frequency: count,
        recommendation: `Customers frequently purchase these together (${count} orders). Consider creating an official store bundle with complimentary cable combs or discount.`
      }));

    return {
      bundlesDiscovered: sortedPairs.length,
      bundles: sortedPairs,
      status: sortedPairs.length > 0 ? 'AVAILABLE' : 'INSUFFICIENT_DATA',
      message: sortedPairs.length > 0 ? null : 'Insufficient multi-item order history to calculate bundled combinations.'
    };
  } catch (error) {
    console.error('getProductBundleInsights Error:', error);
    throw error;
  }
}

/**
 * 8. Real Customer Review Insights & Sentiment Summaries
 */
async function getReviewInsights(prisma) {
  try {
    const reviews = await prisma.productReview.findMany({
      include: {
        product: { select: { id: true, name: true, category: true } },
        user: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (reviews.length === 0) {
      return {
        totalReviews: 0,
        averageRating: 0,
        themes: [],
        positiveHighlights: [],
        complaintHighlights: [],
        status: 'INSUFFICIENT_DATA',
        message: 'Insufficient data available. No reviews stored in database.'
      };
    }

    const avgRating = Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1));

    // Analyze comment keywords
    const positiveThemes = [];
    const negativeThemes = [];

    reviews.forEach(r => {
      const text = (r.comment || '').toLowerCase();
      if (text.includes('fast') || text.includes('smooth') || text.includes('quiet') || text.includes('cool') || text.includes('performance') || text.includes('great') || text.includes('best') || text.includes('good')) {
        positiveThemes.push({ productName: r.product?.name, comment: r.comment, rating: r.rating });
      }
      if (text.includes('hot') || text.includes('temp') || text.includes('noise') || text.includes('loud') || text.includes('slow') || text.includes('issue') || text.includes('defective') || text.includes('expensive')) {
        negativeThemes.push({ productName: r.product?.name, comment: r.comment, rating: r.rating });
      }
    });

    return {
      totalReviews: reviews.length,
      averageRating: avgRating,
      positiveHighlights: positiveThemes.slice(0, 5),
      complaintHighlights: negativeThemes.slice(0, 5),
      recentReviews: reviews.slice(0, 5).map(r => ({
        product: r.product?.name,
        user: r.user?.name,
        rating: r.rating,
        comment: r.comment,
        date: r.createdAt
      }))
    };
  } catch (error) {
    console.error('getReviewInsights Error:', error);
    throw error;
  }
}

/**
 * 9. Natural-Language AI Executive Business Advisor Chat
 */
async function processExecutiveAdvisorChat(prisma, userMessage) {
  try {
    const q = (userMessage || '').toLowerCase();

    // 1. Performance / Store summary
    if (q.includes('summary') || q.includes('perform') || q.includes('how is my store') || q.includes('overview')) {
      const summary = await generateExecutiveSummary(prisma);
      if (!summary.hasOrderData) {
        return `📊 **Store Executive Summary**:
- **Total Catalog Products**: ${summary.storePerformance.totalProducts} SKUs
- **Registered Customers**: ${summary.storePerformance.totalCustomers}
- **Recorded Revenue**: Insufficient data available. (0 completed orders in database)
- **Inventory Alerts**: ${summary.lowStockProductsCount} low-stock item(s), ${summary.outOfStockProductsCount} out-of-stock item(s).

💡 **AI Executive Advice**:
1. Zero sales recorded in PostgreSQL database.
2. Launch first-time buyer coupons and promote high-demand gaming builds on the home page.`;
      }

      return `📊 **Store Executive Summary**:
- **Total Revenue**: ${summary.storePerformance.formattedRevenue}
- **Completed Orders**: ${summary.storePerformance.completedOrdersCount} (Avg Order Value: ${summary.storePerformance.formattedAov})
- **Top-Selling SKU**: ${summary.bestSellingProduct}
- **Top Revenue Category**: ${summary.bestCategory}
- **Inventory Status**: ${summary.lowStockProductsCount} low-stock, ${summary.outOfStockProductsCount} out-of-stock, ${summary.slowSaleProductsCount} slow-movers.

💡 **AI Executive Advice**:
${summary.recommendations.map((r, i) => `${i + 1}. ${r}`).join('\n')}`;
    }

    // 2. Best-selling products & GPUs/CPUs
    if (q.includes('best-selling') || q.includes('best seller') || q.includes('sells the most') || q.includes('top product') || q.includes('top gpu') || q.includes('top cpu')) {
      const best = await getBestSellers(prisma);
      if (best.topProducts.length === 0) {
        return `🏆 **Best-Selling Products**: Insufficient data available. No completed orders recorded in the database.`;
      }

      let res = `🏆 **Best-Selling Products (Based on Completed Orders)**:\n`;
      best.topProducts.slice(0, 5).forEach((p, i) => {
        res += `${i + 1}. **${p.name}** (${p.category}) — ${p.unitsSold} units sold (${formatInr(p.revenue)})\n`;
      });
      res += `\n- **Top GPU**: ${best.topGpu}\n- **Top CPU**: ${best.topCpu}`;
      return res;
    }

    // 3. Products not selling / slow moving
    if (q.includes('not selling') || q.includes('zero sale') || q.includes('slow') || q.includes('stuck') || q.includes('promote')) {
      const slow = await getSlowMovingProducts(prisma);
      if (slow.zeroSalesCount === 0 && slow.highStockLowSalesCount === 0) {
        return `✅ **Product Velocity**: All products in the catalog have active sales history relative to their stock levels.`;
      }

      let res = `⏳ **Products With Low / Zero Sales Velocity**:\n`;
      if (slow.zeroSales.length > 0) {
        res += `\n**Zero Sales Recorded (${slow.zeroSalesCount} items)**:\n`;
        slow.zeroSales.slice(0, 4).forEach((p, i) => {
          res += `${i + 1}. **${p.name}** — ${p.stock} units in stock @ ${formatInr(p.price)}\n`;
        });
      }
      if (slow.highStockLowSales.length > 0) {
        res += `\n**High Stock But Low Sales**:\n`;
        slow.highStockLowSales.slice(0, 3).forEach((p, i) => {
          res += `• **${p.name}**: ${p.stock} in stock, only ${p.unitsSold} sold.\n`;
        });
      }
      res += `\n💡 **AI Strategic Recommendation**: Consider featuring zero-sale components in pre-configured PC Builder templates or creating bundle promotions. (Prices are never auto-adjusted without your consent).`;
      return res;
    }

    // 4. Inventory / Stock advice
    if (q.includes('stock') || q.includes('inventory') || q.includes('restock') || q.includes('out of stock')) {
      const inv = await getInventoryInsights(prisma);
      let res = `📦 **Inventory Analysis**:\n- **Total Stock Valuation**: ${inv.formattedValuation} across ${inv.totalStockUnits} units (${inv.totalSKUs} SKUs)\n- **Out of Stock**: ${inv.outOfStockCount}\n- **Low Stock (<= 10 units)**: ${inv.lowStockCount}\n- **Healthy Stock (10-50 units)**: ${inv.healthyStockCount}\n- **High Stock (> 50 units)**: ${inv.highStockCount}\n`;

      if (inv.restockRecommendations.length > 0) {
        res += `\n🚨 **Restock Priorities**:\n`;
        inv.restockRecommendations.slice(0, 5).forEach((r, i) => {
          res += `${i + 1}. **${r.name}** (Current: ${r.currentStock} units) -> Suggest ordering 30 units\n`;
        });
      } else {
        res += `\nAll SKUs maintain healthy stock margins.`;
      }
      return res;
    }

    // 5. Sales & Revenue questions (today / month / revenue)
    if (q.includes('revenue') || q.includes('sales') || q.includes('today') || q.includes('this month') || q.includes('order')) {
      const sales = await getSalesInsights(prisma);
      return `💰 **Sales & Revenue Analysis**:
- **Total Revenue**: ${sales.formattedRevenue} (${sales.completedOrders} completed orders)
- **Today's Sales**: ${sales.formattedTodayRevenue} (${sales.todayOrdersCount} orders)
- **This Month's Sales**: ${sales.formattedMonthRevenue} (${sales.monthOrdersCount} orders)
- **Order Status Breakdown**: ${sales.completedOrders} Completed, ${sales.pendingOrders} Pending/Processing, ${sales.cancelledOrders} Cancelled
- **Top Revenue Category**: ${sales.topCategoryName} (${sales.topCategoryRevenue})
- **Top Revenue Brand**: ${sales.topBrandName} (${sales.topBrandRevenue})`;
    }

    // 6. Bundles & Products bought together
    if (q.includes('bundle') || q.includes('together') || q.includes('combination')) {
      const bundle = await getProductBundleInsights(prisma);
      if (bundle.bundlesDiscovered === 0) {
        return `🎁 **Product Bundle Opportunities**: Insufficient multi-item order history in database to establish co-purchase patterns.`;
      }

      let res = `🎁 **Frequently Bought Together Combinations**:\n`;
      bundle.bundles.slice(0, 4).forEach((b, i) => {
        res += `${i + 1}. **${b.combination}** (Purchased together ${b.frequency} times)\n   *Recommendation*: ${b.recommendation}\n`;
      });
      return res;
    }

    // 7. Customer Reviews & Complaints
    if (q.includes('review') || q.includes('complaint') || q.includes('rating') || q.includes('customer feedback')) {
      const rev = await getReviewInsights(prisma);
      if (rev.totalReviews === 0) {
        return `⭐ **Customer Reviews Analysis**: Insufficient data available. No reviews submitted yet.`;
      }

      let res = `⭐ **Customer Review Intelligence**:
- **Total Reviews**: ${rev.totalReviews} (Avg Rating: ${rev.averageRating} / 5.0)
`;
      if (rev.positiveHighlights.length > 0) {
        res += `\n**Positive Customer Themes**:\n`;
        rev.positiveHighlights.slice(0, 3).forEach(h => {
          res += `• ${h.productName}: "${h.comment}" (${h.rating}★)\n`;
        });
      }
      if (rev.complaintHighlights.length > 0) {
        res += `\n**Customer Pain Points / Complaints**:\n`;
        rev.complaintHighlights.slice(0, 3).forEach(h => {
          res += `• ${h.productName}: "${h.comment}" (${h.rating}★)\n`;
        });
      }
      return res;
    }

    // 8. Default Store Advisor response
    const summary = await generateExecutiveSummary(prisma);
    return `🤖 **AI Executive Business Advisor**:
I analyzed your live store records.
- Total Products: ${summary.storePerformance.totalProducts}
- Total Revenue: ${summary.storePerformance.formattedRevenue}
- Low Stock Alerts: ${summary.lowStockProductsCount}

You can ask me specific questions such as:
- *"What are my best-selling products?"*
- *"Which products are not selling?"*
- *"Which products have high stock?"*
- *"What are customers buying together?"*
- *"Show me inventory restock priorities"*
- *"Summarize customer reviews"*`;
  } catch (error) {
    console.error('processExecutiveAdvisorChat Error:', error);
    return '⚠️ Unable to complete database analysis at this moment.';
  }
}

module.exports = {
  generateExecutiveSummary,
  getBestSellers,
  getSlowMovingProducts,
  getInventoryInsights,
  getSalesInsights,
  getCustomerInsights,
  getProductBundleInsights,
  getReviewInsights,
  processExecutiveAdvisorChat
};
