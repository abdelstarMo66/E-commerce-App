export class TokenPayloadEntity {
    constructor(id, role, tokenType, version) {
        return {
            id: id,
            role: role,
            tokenType: tokenType,
            version: version,
        }
    }
}