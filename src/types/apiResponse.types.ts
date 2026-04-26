/**
 * =====================================
 * META (Pagination)
 * =====================================
 */

export interface PaginationMeta {
    totalDocs: number;
    skip: number;
    page: number;
    totalPages: number;
    limit: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
    prevPage: number | null;
    nextPage: number | null;
}

/**
 * =====================================
 * STANDARD API RESPONSE
 * =====================================
 */

export interface ApiResponse<T> {
    statusCode: number;
    message: string;
    data: T;
}

/**
 * =====================================
 * PAGINATED RESPONSE
 * =====================================
 */

export interface PaginatedResponse<T> {
    meta: PaginationMeta;
    docs: T[];
}

/**
 * =====================================
 * ERROR RESPONSE (optional but important)
 * =====================================
 */

export interface ErrorResponse {
    statusCode: number;
    message: string;
    error?: any;
}