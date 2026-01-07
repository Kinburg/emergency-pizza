export type PaymentMethod = 'cash';

export type DeliveryAddress = {
    street: string;
    building: string;
    entrance?: string;
    apartment?: string;
};

export type OrderDraft = {
    firstName?: string;
    lastName?: string;

    phone: string;
    address: DeliveryAddress;
    paymentMethod: PaymentMethod;
    comment?: string;
};
