export const globalResponse = (req, res, {statusCode,message, data }) => {
    return res.status(statusCode).json({
        status: "success",
        statusCode: statusCode,
        message: message,
        data: data
    });
}