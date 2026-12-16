import { HttpStatusCode } from "./httpStatusCode.js";

export class MessageDictionary {

    static readonly COMMONMESSAGE = {
        DYNAMICBADMESSAGE: { statusCode: HttpStatusCode.BAD_REQUEST, message: "{0}" },
        DYNAMICSUCCESSMESSAGE: { statusCode: HttpStatusCode.OK, message: "{0}" },
        SUCCESS: { statusCode: HttpStatusCode.OK, message: "Request completed successfully" },
        INTERNALSERVEREOOR: { statusCode: HttpStatusCode.INTERNAL_SERVER_ERROR, message: "Internal server error, please try again after some time." }
    } as const;

    static readonly AUTH = {
        REGISTERSUCCESS: { statusCode: HttpStatusCode.CREATED, message: "User registered successfully." },
        USERALREDYEXIST: { statusCode: HttpStatusCode.BAD_REQUEST, message: "User with given email is already exist." },
        USERNOTEXIST: { statusCode: HttpStatusCode.BAD_REQUEST, message: "User with given name does not exist" },
        INVALIDPASSWORD: { statusCode: HttpStatusCode.BAD_REQUEST, message: "Please provide valid password." },
        SUCCESSUSERGET: { statusCode: HttpStatusCode.OK, message: "User details retrived successfully" },
        LOGINSUCCESS: { statusCode: HttpStatusCode.OK, message: "User login successfull" },
        UNAUTHORIZED: { statusCode: HttpStatusCode.UNAUTHORIZED, message: "Authorization token missing or invalid" },
        TOKENEXPIRED: { statusCode: HttpStatusCode.UNAUTHORIZED, message: "Invalid or expired token" },
        FORBIDDENACCESS: { statusCode: HttpStatusCode.FORBIDDEN, message: "Access denied: Insufficient permissions" },
    } as const;

    static readonly PRODUCT = {
        REGISTERPRODUCTSUCCESS: { statusCode: HttpStatusCode.CREATED, message: "Product registered successfully." },
        PRODUCTSDATAGETSUCCESS: { statusCode: HttpStatusCode.OK, message: "Products retrived successfully." },
        SINGLEPRODUCTGETSUCCESS: { statusCode: HttpStatusCode.OK, message: "Product retrived successfully." },
        PRODUCTNOTFOUND: { statusCode: HttpStatusCode.BAD_REQUEST, message: "Product not found, please provide valid input." },
        UPDATEPRODUCTSUCCESS: { statusCode: HttpStatusCode.OK, message: "Product updated successfully." },
        DELETEPRODUCTSUCCESS: { statusCode: HttpStatusCode.OK, message: "Product deleted successfully." },
        PRODUCTINUSE: { statusCode: HttpStatusCode.BAD_REQUEST, message: "Cannot delete product because it has existing purchases." }

    } as const;

    static readonly PURCHASE = {
        PURCHASEREGISTREDSUCCESS: { statusCode: HttpStatusCode.CREATED, message: "Purchase registered successfully" }
    }
}

type ValueOf<T> = T[keyof T];

export type MessageConstants =
    | ValueOf<typeof MessageDictionary.COMMONMESSAGE>
    | ValueOf<typeof MessageDictionary.AUTH>
    | ValueOf<typeof MessageDictionary.PRODUCT>
    | ValueOf<typeof MessageDictionary.PURCHASE>;