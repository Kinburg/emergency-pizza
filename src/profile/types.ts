export type UserProfile = {
    firstName: string;
    lastName: string;
    phone: string;
    address: {
        street: string;
        building: string;
        entrance?: string;
        apartment?: string;
    };
};
