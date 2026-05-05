export interface House {
  id: string;
  user_id: string;
  name: string;
  address: string;
  created_at: string;
}

export interface Tenant {
  id: string;
  user_id: string;
  house_id: string;
  name: string;
  phone: string;
  room_number: string;
  rent_amount: number;
  created_at: string;
  houses?: {
    name: string;
  };
}

export interface Rent {
  id: string;
  tenant_id: string;
  user_id: string;
  paid_for_month: string;
  amount_paid: number;
  payment_date: string;
  status: 'paid' | 'pending';
  type: 'rent' | 'advance';
  notes?: string;
  tenants?: {
    name: string;
    room_number: string;
  };
}
