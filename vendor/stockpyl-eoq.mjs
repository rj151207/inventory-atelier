/**
 * Browser adaptation of Stockpyl's economic_order_quantity function.
 * Copyright (c) 2025 Lawrence V. Snyder. MIT; see STOCKPYL_LICENSE.txt.
 * Source: https://stockpyl.readthedocs.io/en/latest/_modules/stockpyl/eoq.html
 * The complete Stockpyl Python package is NOT bundled or executed.
 * Adaptation: JavaScript object result, finite-input validation; equations unchanged.
 */
export function economicOrderQuantity(fixedCost,holdingCost,demandRate,orderQuantity=null) {
  if(![fixedCost,holdingCost,demandRate].every(Number.isFinite)||fixedCost<0||holdingCost<=0||demandRate<0)throw new Error('Invalid EOQ parameters');
  if(orderQuantity!==null&&(!Number.isFinite(orderQuantity)||orderQuantity<=0))throw new Error('Order quantity must be positive');
  const quantity=orderQuantity??Math.sqrt(2*fixedCost*demandRate/holdingCost);
  const cost=orderQuantity===null?quantity*holdingCost:fixedCost*demandRate/quantity+holdingCost*quantity/2;
  return {quantity,cost};
}
