export const allAdminDTO = (admins) => {
    return admins.map((admin) => {
        return {
            id: admin._id,
            name: admin.name,
            username: admin.username,
            phone: admin.phone,
            gender: admin.gender,
            profileImage: admin.profileImage ? admin.profileImage.secure_url ?? null : null,
            adminRole: admin.adminRole,
            isBlocked: admin.isBlocked,
        };
    })
};

export const adminDTO = (admin) => {
    return {
        id: admin._id,
        name: admin.name,
        username: admin.username,
        phone: admin.phone,
        gender: admin.gender,
        profileImage: admin.profileImage ? admin.profileImage.secure_url ?? null : null,
        adminRole: admin.adminRole,
        isBlocked: admin.isBlocked,
    };
}