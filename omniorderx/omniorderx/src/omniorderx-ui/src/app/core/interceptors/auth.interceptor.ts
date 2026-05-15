import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';


const SKIP_URLS = ['/auth/login', '/auth/register'];

export const jwtInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  
  const shouldSkip = SKIP_URLS.some(url => req.url.includes(url));
  if (shouldSkip) {
    return next(req);
  }

  
  const token = localStorage.getItem('omni_token');

  
  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(authReq);
  }

  
  return next(req);
};
