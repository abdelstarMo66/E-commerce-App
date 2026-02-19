export const allUsersDTO = (users) => {
    return users.map(user => {
        return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            phone: user.phone,
            gender: user.gender,
            profileImage: user.profileImage ? user.profileImage.secure_url ?? null : null,
            isEmailVerified: user.isEmailVerified,
            isBlocked: user.isBlocked,
        }
    });
};

export const userDTO = (user) => {
    if (!user) return null;

    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        gender: user.gender,
        profileImage: user.profileImage ? user.profileImage.secure_url ?? null : null,
        addresses: user.addresses?.map(userAddress => (userAddressDTO(userAddress))),
    };
};

export const userAddressDTO = (userAddress) => {
    if (!userAddress) return null;

    return {
        id: userAddress._id?.toString(),
        label: userAddress.label,
        fullName: userAddress.fullName,
        phone: userAddress.phone,
        country: userAddress.country,
        state: userAddress.state,
        city: userAddress.city,
        street: userAddress.street,
        building: userAddress.building,
        apartment: userAddress.apartment,
        postalCode: userAddress.postalCode,
        latitude: userAddress.latitude,
        longitude: userAddress.longitude,
        isDefault: userAddress.isDefault,
    }
}