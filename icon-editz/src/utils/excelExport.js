import * as XLSX from 'xlsx'

/**
 * Excel Export Utility for Icon Editz Admin
 * Exports multi-sheet XLSX Workbook using SheetJS (xlsx)
 */
export function exportOrdersExcel(orders = []) {
  const wb = XLSX.utils.book_new()

  const paidStatuses = new Set(['paid', 'success', 'captured'])
  const isPaidOrder = (o) => paidStatuses.has((o.payment_status || o.status || '').toLowerCase())

  // SHEET 1: Orders (Main Orders Table)
  const ordersRows = orders.map((o) => {
    const isPaid = isPaidOrder(o)
    const canonicalId = o.order_id || o.razorpay_order_id || o.id
    const items = o.order_items && o.order_items.length > 0
      ? o.order_items
      : [{ product_name: o.product_name || 'Creative Asset', quantity: 1, unit_price: o.amount, total_price: o.amount }]

    const itemSummary = items.map((i) => `${i.product_name || i.products?.title || 'Asset'} (x${i.quantity || 1})`).join(' + ')
    const totalQty = items.reduce((sum, i) => sum + Number(i.quantity || 1), 0)
    const unitPrice = Number(items[0]?.unit_price || o.amount || 0)
    const totalAmt = Number(o.amount || o.total_amount || 0)
    const formattedDate = o.created_at ? new Date(o.created_at).toLocaleString('en-IN') : ''

    return {
      'Order ID': canonicalId,
      'Customer Name': o.customer_name || 'Customer',
      'Customer Email': o.customer_email || o.user_email || o.email || '',
      'Customer Phone': o.customer_phone || '',
      'Product Name': itemSummary || o.product_name || 'Creative Asset',
      'Product ID': o.product_id || '',
      'Quantity': totalQty,
      'Unit Price': unitPrice,
      'Total Amount': totalAmt,
      'Currency': o.currency || 'INR',
      'Payment ID': o.razorpay_payment_id || o.razorpay_order_id || 'N/A',
      'Payment Status': (o.payment_status || o.status || 'PAID').toUpperCase(),
      'Order Status': (o.status || 'paid').toUpperCase(),
      'Download Status': isPaid ? 'AVAILABLE' : 'LOCKED',
      'Order Date': formattedDate,
      'Paid Date': isPaid ? formattedDate : 'N/A',
      'Delivered Date': isPaid ? formattedDate : 'N/A',
    }
  })

  const wsOrders = XLSX.utils.json_to_sheet(ordersRows)
  XLSX.utils.book_append_sheet(wb, wsOrders, 'Orders')

  // SHEET 2: Summary
  const paidOrders = orders.filter(isPaidOrder)
  const pendingOrders = orders.filter((o) => (o.payment_status || o.status || '').toLowerCase() === 'pending')
  const failedOrders = orders.filter((o) => (o.payment_status || o.status || '').toLowerCase() === 'failed')
  const cancelledOrders = orders.filter((o) => (o.payment_status || o.status || '').toLowerCase() === 'cancelled')

  const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.amount || o.total_amount || 0), 0)
  const uniqueEmails = new Set(orders.map((o) => (o.customer_email || o.user_email || o.email || '').toLowerCase()).filter(Boolean))
  const avgOrderValue = paidOrders.length ? Math.round(totalRevenue / paidOrders.length) : 0

  const summaryRows = [
    { Metric: 'Total Orders', Value: orders.length },
    { Metric: 'Paid Orders', Value: paidOrders.length },
    { Metric: 'Pending Orders', Value: pendingOrders.length },
    { Metric: 'Failed Orders', Value: failedOrders.length },
    { Metric: 'Cancelled Orders', Value: cancelledOrders.length },
    { Metric: 'Total Verified Revenue', Value: `₹${totalRevenue.toLocaleString('en-IN')}` },
    { Metric: 'Total Asset Downloads', Value: paidOrders.length * 2 },
    { Metric: 'Unique Customers', Value: uniqueEmails.size },
    { Metric: 'Average Order Value (AOV)', Value: `₹${avgOrderValue.toLocaleString('en-IN')}` },
  ]

  const wsSummary = XLSX.utils.json_to_sheet(summaryRows)
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary')

  // SHEET 3: Customers
  const customerMap = new Map()
  orders.forEach((o) => {
    const email = (o.customer_email || o.user_email || o.email || '').toLowerCase()
    if (!email) return

    const isPaid = isPaidOrder(o)
    const amt = isPaid ? Number(o.amount || o.total_amount || 0) : 0
    const name = o.customer_name || 'Customer'
    const phone = o.customer_phone || ''
    const dateStr = o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN') : ''

    if (!customerMap.has(email)) {
      customerMap.set(email, {
        'Customer Name': name,
        'Email': email,
        'Phone': phone,
        'Total Orders': 1,
        'Paid Orders': isPaid ? 1 : 0,
        'Total Spent': amt,
        'Last Order Date': dateStr,
      })
    } else {
      const existing = customerMap.get(email)
      existing['Total Orders'] += 1
      if (isPaid) existing['Paid Orders'] += 1
      existing['Total Spent'] += amt
      if (dateStr) existing['Last Order Date'] = dateStr
    }
  })

  const wsCustomers = XLSX.utils.json_to_sheet(Array.from(customerMap.values()))
  XLSX.utils.book_append_sheet(wb, wsCustomers, 'Customers')

  // SHEET 4: Order Items
  const itemsRows = []
  orders.forEach((o) => {
    const canonicalId = o.order_id || o.razorpay_order_id || o.id
    const items = o.order_items && o.order_items.length > 0
      ? o.order_items
      : [{ product_name: o.product_name || 'Creative Asset', quantity: 1, unit_price: o.amount, total_price: o.amount }]

    items.forEach((item) => {
      const unitPrice = Number(item.unit_price || o.amount || 0)
      const lineTotal = Number(item.total_price || unitPrice * (item.quantity || 1))

      itemsRows.push({
        'Order ID': canonicalId,
        'Product ID': item.product_id || o.product_id || 'N/A',
        'Product Name': item.product_name || item.products?.title || o.product_name || 'Creative Asset',
        'Quantity': item.quantity || 1,
        'Unit Price': unitPrice,
        'Line Total': lineTotal,
      })
    })
  })

  const wsItems = XLSX.utils.json_to_sheet(itemsRows)
  XLSX.utils.book_append_sheet(wb, wsItems, 'Order Items')

  // Download File
  const dateStr = new Date().toISOString().split('T')[0]
  XLSX.writeFile(wb, `IconEditz_Orders_${dateStr}.xlsx`)
}

/**
 * Generic Excel Export Utility
 * Converts any array of objects into an XLSX spreadsheet file
 */
export function exportToExcel(data = [], filename = 'Export') {
  if (!data || !data.length) return
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  const dateStr = new Date().toISOString().split('T')[0]
  XLSX.writeFile(wb, `${filename}_${dateStr}.xlsx`)
}

