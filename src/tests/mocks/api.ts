import { AxiosInstance, AxiosResponse } from 'axios';

export const mockApiResponse = {
    success: true,
    data: {
        id: '1',
        title: 'Test Title',
        content: 'Test Content'
    }
};

export const mockApiError = {
    response: {
        status: 400,
        data: {
            message: 'Bad Request'
        }
    }
};

export const mockApi: jest.Mocked<Pick<AxiosInstance, 'request' | 'get' | 'post' | 'put' | 'delete'>> = {
    request: jest.fn(),
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn()
};

export const mockApiSuccess = <T>(data: T): Promise<AxiosResponse<T>> =>
    Promise.resolve({
        data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {}
    });

export const mockApiFailure = (error: any): Promise<never> =>
    Promise.reject(error); 