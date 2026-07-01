import emailjs from '@emailjs/browser'

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID
const CHEF_TEMPLATE = import.meta.env.VITE_EMAILJS_CHEF_TEMPLATE_ID
const CUSTOMER_TEMPLATE = import.meta.env.VITE_EMAILJS_CUSTOMER_TEMPLATE_ID
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

// Initialize EmailJS
emailjs.init(PUBLIC_KEY)

/**
 * Send order notification email to Chef Yogesh
 */
export async function sendChefEmail(order) {
  const itemsList = order.items
    .map(i => `• ${i.name}${i.size ? ` (${i.size})` : ''} × ${i.quantity} — $${(i.price * i.quantity).toFixed(2)}`)
    .join('\n')

  const params = {
    order_id: order.id.slice(0, 8).toUpperCase(),
    customer_name: order.customer_name,
    customer_phone: order.customer_phone,
    customer_email: order.customer_email,
    order_date: order.requested_date,
    order_time: order.requested_time,
    order_type: order.order_type === 'delivery' ? `Delivery to: ${order.delivery_address}` : 'Pickup',
    items_list: itemsList,
    subtotal: `$${order.subtotal.toFixed(2)}`,
    delivery_fee: order.delivery_fee > 0 ? `$${order.delivery_fee.toFixed(2)}` : 'N/A',
    tip_amount: order.tip_amount > 0 ? `$${order.tip_amount.toFixed(2)}` : '$0.00',
    total_amount: `$${order.total_amount.toFixed(2)}`,
    payment_method: order.payment_method,
    notes: order.notes || 'None',
    to_email: 'yogidua1011@gmail.com',
  }

  try {
    await emailjs.send(SERVICE_ID, CHEF_TEMPLATE, params)
    console.log('Chef email sent ✓')
  } catch (err) {
    console.error('Chef email failed:', err)
  }
}

/**
 * Send order confirmation email to customer
 */
export async function sendCustomerEmail(order) {
  const itemsList = order.items
    .map(i => `• ${i.name}${i.size ? ` (${i.size})` : ''} × ${i.quantity} — $${(i.price * i.quantity).toFixed(2)}`)
    .join('\n')

  const params = {
    to_email: order.customer_email,
    to_name: order.customer_name,
    order_id: order.id.slice(0, 8).toUpperCase(),
    order_date: order.requested_date,
    order_time: order.requested_time,
    order_type: order.order_type === 'delivery' ? `Delivery to: ${order.delivery_address}` : 'Pickup',
    items_list: itemsList,
    subtotal: `$${order.subtotal.toFixed(2)}`,
    delivery_fee: order.delivery_fee > 0 ? `$${order.delivery_fee.toFixed(2)}` : 'N/A',
    tip_amount: order.tip_amount > 0 ? `$${order.tip_amount.toFixed(2)}` : '$0.00',
    total_amount: `$${order.total_amount.toFixed(2)}`,
    payment_method: order.payment_method,
    notes: order.notes || 'None',
  }

  try {
    await emailjs.send(SERVICE_ID, CUSTOMER_TEMPLATE, params)
    console.log('Customer email sent ✓')
  } catch (err) {
    console.error('Customer email failed:', err)
  }
}
