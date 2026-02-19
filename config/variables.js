export class Variables {
    // Server
    static PORT = 6000;
    static BASE_URL = "http://localhost:6000";
    static NODE_ENV = 'development';

    // Token (jsonwebtoken)
    static JWT_SECRET_KEY = "bf65f42b98779bc8927f26b41125a1191ac593b7c3c0f4e7a8648270966a5635";
    static JWT_EXPIRE_TIME = "30d";

    // Database (mongoose)
    static MONGO_URL = "mongodb+srv://muhammed_exe:storeapp2026@store.ucob1p6.mongodb.net/store?retryWrites=true&w=majority";
}