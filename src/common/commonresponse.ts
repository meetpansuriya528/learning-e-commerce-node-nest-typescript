import { HttpStatusCode } from "./httpStatusCode.js";
import { MessageConstants } from "./messageConstants.js";

export interface ICommonResponse {
    statusCode: HttpStatusCode;
    message: string;
}

export interface ISingleDataGetApiResponse<T = null> extends ICommonResponse {
    data: T | null;
}

export interface IPaginatedDataGetApiResponse<T = null> extends ICommonResponse {
    data: T[] | null;
    totalCount: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

export interface IErrorResponse extends ICommonResponse {
    stackTrace: string | null;
}

export type BaseResponse<T = unknown> = ICommonResponse | ISingleDataGetApiResponse<T> | IPaginatedDataGetApiResponse<T> | IErrorResponse;

function formatMessage(template: string, params: unknown[] = []): string {
    if (params.length === 0) return template;

    return template.replace(/\{(\d+)\}/g, (match, index) => {
        const value = params[Number(index)];
        return value !== undefined && value !== null ? String(value) : match;
    });
}

export function CommonResponse(messageEntry: MessageConstants,
    params: unknown[] = []
): ICommonResponse {
    return {
        statusCode: messageEntry.statusCode,
        message: formatMessage(messageEntry.message, params)
    }
}


export function SuccessResponse<T>(
    messageEntry: MessageConstants,
    data: T,
    params: unknown[] = []
): ISingleDataGetApiResponse<T> {
    return {
        statusCode: messageEntry.statusCode,
        message: formatMessage(messageEntry.message, params),
        data
    };
}

export function PaginatedResponse<T>(
    messageEntry: MessageConstants,
    data: T[],
    totalCount: number,
    page: number,
    limit: number,
    params: unknown[] = []
): IPaginatedDataGetApiResponse<T> {
    return {
        statusCode: messageEntry.statusCode,
        message: formatMessage(messageEntry.message, params),
        data,
        totalCount,
        hasNext: page * limit < totalCount,
        hasPrevious: page > 1
    };
}

export function ErrorResponse(
    messageEntry: MessageConstants,
    stackTrace: string | null = null,
    params: unknown[] = []
): IErrorResponse {
    return {
        statusCode: messageEntry.statusCode,
        message: formatMessage(messageEntry.message, params),
        stackTrace: process.env.NODE_ENV === "development" ? stackTrace : null
    };
}