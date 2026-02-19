import userAuthRoute from './userAuthRoute.js';
import userRoute from './userRoute.js';
import adminRoute from './adminRoute.js';

export const mountRoutes = (app) => {
    app.use('/api/v1/userAuth', userAuthRoute);
    app.use('/api/v1/user', userRoute);
    app.use('/api/v1/admin', adminRoute);
}