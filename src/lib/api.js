import { supabase } from './supabase'
import { businessToday } from './format'

/** Active menu items, ordered for display. */
export async function fetchMenu() {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

/**
 * Save an order + its line items.
 * `cart` = [{ menu_item_id, name_fr, name_ar, unit_price, qty }]
 */
export async function saveOrder(cart, userId) {
  const total = cart.reduce((s, l) => s + l.unit_price * l.qty, 0)

  const { data: order, error: e1 } = await supabase
    .from('orders')
    .insert({ total, created_by: userId })
    .select()
    .single()
  if (e1) throw e1

  const items = cart.map((l) => ({
    order_id: order.id,
    menu_item_id: l.menu_item_id,
    name_fr: l.name_fr,
    name_ar: l.name_ar,
    unit_price: l.unit_price,
    qty: l.qty,
    line_total: l.unit_price * l.qty,
  }))
  const { error: e2 } = await supabase.from('order_items').insert(items)
  if (e2) throw e2

  return order
}

/** Today's orders (newest first) with their line items. */
export async function fetchTodayOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('business_date', businessToday())
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function deleteOrder(id) {
  const { error } = await supabase.from('orders').delete().eq('id', id)
  if (error) throw error
}

export async function markPrinted(id) {
  await supabase.from('orders').update({ printed: true }).eq('id', id)
}

/** Orders (with line items) for one business day, newest first. */
export async function fetchOrdersForDate(date) {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('business_date', date)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

/** Orders (with line items) within an inclusive date range. */
export async function fetchOrdersBetween(from, to) {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .gte('business_date', from)
    .lte('business_date', to)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchClosingForDate(date) {
  const { data, error } = await supabase
    .from('day_closings')
    .select('*')
    .eq('business_date', date)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function fetchClosingsBetween(from, to) {
  const { data, error } = await supabase
    .from('day_closings')
    .select('*')
    .gte('business_date', from)
    .lte('business_date', to)
  if (error) throw error
  return data
}

// ---------- Settings & account ----------

export async function updateSettings(patch) {
  const { data, error } = await supabase
    .from('settings')
    .update(patch)
    .eq('id', 1)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updatePassword(password) {
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw error
}

// ---------- Menu management (includes hidden items) ----------

export async function fetchAllMenu() {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .order('category', { ascending: true })
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

export async function createMenuItem(payload) {
  const { data, error } = await supabase.from('menu_items').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function updateMenuItem(id, patch) {
  const { data, error } = await supabase.from('menu_items').update(patch).eq('id', id).select().single()
  if (error) throw error
  return data
}

/**
 * Delete an item. If it's referenced by past orders the DB blocks the delete,
 * so we fall back to hiding it (active=false) and report that.
 * Returns { deleted: boolean }.
 */
export async function deleteMenuItem(id) {
  const { error } = await supabase.from('menu_items').delete().eq('id', id)
  if (!error) return { deleted: true }
  await supabase.from('menu_items').update({ active: false }).eq('id', id)
  return { deleted: false }
}

/** Create or update the closing for a day (one row per business_date). */
export async function upsertClosing(payload) {
  const { data, error } = await supabase
    .from('day_closings')
    .upsert(payload, { onConflict: 'business_date' })
    .select()
    .single()
  if (error) throw error
  return data
}
