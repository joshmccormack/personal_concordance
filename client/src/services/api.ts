import axios from 'axios';
import { ApiResponse, User, Passage, Topic, SearchResults, UploadResponse, UserSettings, AppNotification } from '../types/index';

class ApiService {
  private static instance: ApiService;
  private api: any;
  
  private constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    // Add request interceptor for authentication token
    this.api.interceptors.request.use(
      (config: any) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error: any) => {
        return Promise.reject(error);
      }
    );
    
    // Add response interceptor for error handling
    this.api.interceptors.response.use(
      (response: any) => response,
      (error: any) => {
        if (error.response && error.response.status === 401) {
          // Handle unauthorized access (token expired, etc.)
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }
  
  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }
  
  // Authentication methods
  async register(userData: { username: string; email: string; password: string; name?: string }): Promise<ApiResponse<{ user: User; token: string }>> {
    try {
      const response = await this.api.post('/auth/register', userData);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async login(credentials: { emailOrUsername: string; password: string }): Promise<ApiResponse<{ user: User; token: string }>> {
    console.log('DEBUG api.login called with:', credentials);
    try {
      const response = await this.api.post('/auth/login', credentials);
      console.log('DEBUG api.login response:', response);
      
      // Store token and user data
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return { success: true, data: response.data };
    } catch (error) {
      console.error('DEBUG api.login error:', error);
      return this.handleError(error);
    }
  }
  
  async logout(): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await this.api.post('/auth/logout');
      
      // Clear token and user data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async getCurrentUser(): Promise<ApiResponse<User>> {
    try {
      const response = await this.api.get('/auth/me');
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  // User methods
  async getUserById(userId: string): Promise<ApiResponse<User>> {
    try {
      const response = await this.api.get(`/users/${userId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async getUserProfile(userId: string): Promise<ApiResponse<{ user: User; stats: any }>> {
    try {
      const response = await this.api.get(`/users/${userId}/profile`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async updateUser(userId: string, userData: Partial<User>): Promise<ApiResponse<User>> {
    try {
      const response = await this.api.put(`/users/${userId}`, userData);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getUserSettings(userId: string): Promise<ApiResponse<UserSettings>> {
    try {
      const response = await this.api.get(`/users/${userId}/settings`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateUserSettings(userId: string, settings: UserSettings): Promise<ApiResponse<UserSettings>> {
    try {
      const response = await this.api.put(`/users/${userId}/settings`, settings);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getUserPassages(userId: string, page = 1, limit = 20): Promise<ApiResponse<any>> {
    try {
      const response = await this.api.get(`/users/${userId}/passages`, {
        params: { page, limit }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
   async getUserTopics(userId: string, page = 1, limit = 20): Promise<ApiResponse<any>> {
     try {
       // If userId is empty string, get current user's topics without specifying userId in URL
       const url = userId ? `/users/${userId}/topics` : '/users/me/topics';
       const response = await this.api.get(url, {
         params: { page, limit }
       });
       return { success: true, data: response.data };
     } catch (error) {
       return this.handleError(error);
     }
   }
  
  // Passage methods
  async createPassage(passageData: Omit<Passage, '_id' | 'createdBy' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Passage>> {
    try {
      const response = await this.api.post('/passages', passageData);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getPassage(passageId: string): Promise<ApiResponse<Passage>> {
    try {
      const response = await this.api.get(`/passages/${passageId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateUserPassage(passageId: string, passageData: Partial<Passage>): Promise<ApiResponse<Passage>> {
    try {
      const response = await this.api.put(`/passages/${passageId}/user`, passageData);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteUserPassage(passageId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await this.api.delete(`/passages/${passageId}/user`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async getPassageById(passageId: string): Promise<ApiResponse<Passage>> {
    try {
      const response = await this.api.get(`/passages/${passageId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async updatePassage(passageId: string, passageData: Partial<Passage>): Promise<ApiResponse<Passage>> {
    try {
      const response = await this.api.put(`/passages/${passageId}`, passageData);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async deletePassage(passageId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await this.api.delete(`/passages/${passageId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async getPassageTopics(passageId: string): Promise<ApiResponse<SearchResults<Topic>>> {
    try {
      const response = await this.api.get(`/passages/${passageId}/topics`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async assignTopicsToPassage(passageId: string, topicIds: string[]): Promise<ApiResponse<any>> {
    try {
      const response = await this.api.post(`/passages/${passageId}/topics`, { topicIds });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async getUsersWhoSavedPassage(passageId: string, page = 1, limit = 20): Promise<ApiResponse<SearchResults<{ user: User; savedAt: string; topics: Topic[]; notes?: string; isFavorite: boolean }>>> {
    try {
      const response = await this.api.get(`/search/passages/${passageId}/users`, {
        params: { page, limit }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  // Topic methods
  async createTopic(topicData: Omit<Topic, '_id' | 'createdBy' | 'createdAt' | 'updatedAt' | 'passages'>): Promise<ApiResponse<Topic>> {
    try {
      const response = await this.api.post('/topics', topicData);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async getTopicById(topicId: string): Promise<ApiResponse<Topic>> {
    try {
      const response = await this.api.get(`/topics/${topicId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async updateTopic(topicId: string, topicData: Partial<Topic>): Promise<ApiResponse<Topic>> {
    try {
      const response = await this.api.put(`/topics/${topicId}`, topicData);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async deleteTopic(topicId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await this.api.delete(`/topics/${topicId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async getTopicPassages(topicId: string, page = 1, limit = 20): Promise<ApiResponse<SearchResults<Passage>>> {
    try {
      const response = await this.api.get(`/topics/${topicId}/passages`, {
        params: { page, limit }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async copyTopicToUser(topicId: string, copyPassages = false): Promise<ApiResponse<Topic>> {
    try {
      const response = await this.api.post(`/topics/${topicId}/copy`, {
        copyPassages
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  // Search methods
  async searchPassages(query: string, page = 1, limit = 20, includePrivate = false): Promise<ApiResponse<SearchResults<Passage>>> {
    try {
      const response = await this.api.get('/search/passages', {
        params: { query, page, limit, includePrivate }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async advancedPassageSearch(
    query: string,
    filters: {
      book?: string;
      version?: string;
      language?: string;
      minChapter?: number;
      maxChapter?: number;
      user?: string;
    } = {},
    page = 1,
    limit = 20,
    includePrivate = false
  ): Promise<ApiResponse<SearchResults<Passage>>> {
    try {
      const response = await this.api.get('/search/passages/advanced', {
        params: { query, page, limit, includePrivate, ...filters }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async searchTopics(query: string, page = 1, limit = 20, includePrivate = false): Promise<ApiResponse<SearchResults<Topic>>> {
    try {
      const response = await this.api.get('/search/topics', {
        params: { query, page, limit, includePrivate }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async searchUsers(query: string, page = 1, limit = 20): Promise<ApiResponse<SearchResults<User>>> {
    try {
      const response = await this.api.get('/search/users', {
        params: { query, page, limit }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async getPassagesByTopic(topicId: string, page = 1, limit = 20): Promise<ApiResponse<SearchResults<Passage>>> {
    try {
      const response = await this.api.get(`/search/topics/${topicId}/passages`, {
        params: { page, limit }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  // Bible API methods
  async getBibleTranslations(): Promise<ApiResponse<{ translations: any[] }>> {
    try {
      const response = await this.api.get('/bible/translations');
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async fetchBiblePassage(reference: string, translation = 'KJV'): Promise<ApiResponse<{ passage: any }>> {
    try {
      const response = await this.api.get('/bible/passage', {
        params: { reference, translation }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async fetchBibleChapter(book: string, chapter: number, translation = 'KJV'): Promise<ApiResponse<{ chapter: any }>> {
    try {
      const response = await this.api.get('/bible/chapter', {
        params: { book, chapter, translation }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async saveBiblePassage(reference: string, translation = 'KJV', notes?: string, topics?: string[]): Promise<ApiResponse<any>> {
    try {
      const response = await this.api.post('/bible/save-passage', {
        reference,
        translation,
        notes,
        topics
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async saveBibleChapter(book: string, chapter: number, translation = 'KJV', topics?: string[]): Promise<ApiResponse<any>> {
    try {
      const response = await this.api.post('/bible/save-chapter', {
        book,
        chapter,
        translation,
        topics
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Upload methods
  async uploadBibleFile(file: File, version: string, language: string): Promise<ApiResponse<UploadResponse>> {
    try {
      const formData = new FormData();
      formData.append('bibleFile', file);
      formData.append('version', version);
      formData.append('language', language);
      
      const response = await this.api.post('/uploads/bible', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  async uploadBibleText(text: string, version: string, language: string): Promise<ApiResponse<UploadResponse>> {
    try {
      const response = await this.api.post('/uploads/bible-text', {
        text,
        version,
        language
      });
      
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  // Notification methods
  async getUserNotifications(page = 1, limit = 20): Promise<ApiResponse<SearchResults<AppNotification>>> {
    try {
      const response = await this.api.get('/notifications', {
        params: { page, limit }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async markNotificationAsRead(notificationId: string): Promise<ApiResponse<Notification>> {
    try {
      const response = await this.api.put(`/notifications/${notificationId}/read`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async markAllNotificationsAsRead(): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await this.api.put('/notifications/mark-all-read');
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteNotification(notificationId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await this.api.delete(`/notifications/${notificationId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getUnreadNotificationCount(): Promise<ApiResponse<{ count: number }>> {
    try {
      const response = await this.api.get('/notifications/unread-count');
      return { success: true, data: response.data };
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Utility methods
  private handleError(error: any): ApiResponse<any> {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      const responseData = error.response.data as { message?: string; error?: string };
      return {
        success: false,
        error: responseData.message || responseData.error || 'An error occurred',
        message: error.response.statusText
      };
    } else if (error.request) {
      // The request was made but no response was received
      return {
        success: false,
        error: 'No response received from server',
        message: error.message
      };
    } else {
      // Something happened in setting up the request that triggered an Error
      return {
        success: false,
        error: error.message || 'Request setup error',
        message: 'Error setting up request'
      };
    }
  }
  
  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }
  
  // Get current user from localStorage
  getCurrentUserFromStorage(): User | null {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  }
}

export default ApiService.getInstance();