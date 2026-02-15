import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

interface CacheEntry<T> {
  data: Observable<T>;
  timestamp: number;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, CacheEntry<unknown>>();
  private readonly baseUrl = `${environment.apiBaseUrl}/${environment.apiKey}`;
  private readonly cacheTTL = environment.cacheTTL;

  /**
   * Makes a GET request with caching support
   * @param endpoint - API endpoint (e.g., 'all_sports.php')
   * @param useCache - Whether to use cache (default: true)
   */
  get<T>(endpoint: string, useCache = true): Observable<T> {
    const url = `${this.baseUrl}/${endpoint}`;
    const cacheKey = url;

    if (useCache && this.isCacheValid(cacheKey)) {
      return this.getFromCache<T>(cacheKey)!;
    }

    const request$ = this.http.get<T>(url).pipe(
      tap(() => console.log(`[ApiService] Fetched: ${endpoint}`)),
      catchError((error: HttpErrorResponse) => this.handleError(error)),
      shareReplay(1),
    );

    if (useCache) {
      this.setCache(cacheKey, request$);
    }

    return request$;
  }

  /**
   * Clears all cached data
   */
  clearCache(): void {
    this.cache.clear();
    console.log('[ApiService] Cache cleared');
  }

  /**
   * Clears cache for a specific endpoint
   */
  clearCacheFor(endpoint: string): void {
    const url = `${this.baseUrl}/${endpoint}`;
    this.cache.delete(url);
    console.log(`[ApiService] Cache cleared for: ${endpoint}`);
  }

  private isCacheValid(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    const isExpired = Date.now() - entry.timestamp > this.cacheTTL;
    if (isExpired) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  private getFromCache<T>(key: string): Observable<T> | null {
    const entry = this.cache.get(key);
    return entry ? (entry.data as Observable<T>) : null;
  }

  private setCache<T>(key: string, data: Observable<T>): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Server Error (${error.status}): ${error.message}`;
    }

    console.error('[ApiService] Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
