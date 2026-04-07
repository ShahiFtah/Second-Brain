import axios from 'axios'

export const api = axios.create({ baseURL: '/api' })

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Redirect to login on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// --- Auth ---
export const authApi = {
  register: (email: string, password: string) =>
    api.post<{ access_token: string }>('/auth/register', { email, password }),
  login: (email: string, password: string) =>
    api.post<{ access_token: string }>('/auth/login', { email, password }),
}

// --- Notes ---
export interface Note {
  id: number
  title: string
  content: string
  tags: string[]
  created_at: string
  updated_at: string
}

export const notesApi = {
  list: () => api.get<Note[]>('/notes/'),
  get: (id: number) => api.get<Note>(`/notes/${id}`),
  create: (data: { title: string; content: string; tags: string[] }) =>
    api.post<Note>('/notes/', data),
  update: (id: number, data: Partial<Note>) => api.patch<Note>(`/notes/${id}`, data),
  delete: (id: number) => api.delete(`/notes/${id}`),
}

// --- Search ---
export interface SearchResult {
  note: Note
  score: number
}

export const searchApi = {
  search: (query: string) =>
    api.post<SearchResult[]>('/search/', { query, limit: 10 }),
}
