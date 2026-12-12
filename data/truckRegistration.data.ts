// Logical test data for the Truck Registration cases.
const goodsInOrder = '4391082276';
export const multipleGoodsInOrders = ['4391078191', '4391079223'];
export const nonexistentGoodsInOrder = '9999999999';

export type Truck = {
  truckNo: string;
  truckType: string;
  deliveryType: 'Goods In' | 'Goods Out' | 'Other';
  orders: string[];
  licence: string;
  driver: string;
  inWeight: string;
  outWeight: string;
};

// Unique truck number on every run, because the plant keeps old trucks.
export function newTruck(over: Partial<Truck> = {}): Truck {
  const stamp = Date.now().toString().slice(-8);
  return {
    truckNo: `${stamp}`,
    truckType: '20 ft Container',
    deliveryType: 'Goods In',
    orders: [goodsInOrder],
    licence: `DL-${stamp}`,
    driver: 'driver-' + stamp,
    inWeight: '10000',
    outWeight: '6000',
    ...over,
  };
}
