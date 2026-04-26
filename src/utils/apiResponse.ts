
import { ApiResponse } from "../types/apiResponse.types";

export const sendResponse = <T>(
    res: any,
    {
        statusCode = 200,
        message = "Success",
        data,
    }: ApiResponse<T>
) => {
    return res.status(statusCode).json({
        statusCode,
        message,
        data,
    });
};