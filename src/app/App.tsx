import { useState, useEffect } from 'react';
import { Lock, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';

const RESET_PAGE_PATH = '/reset-password';
const RESET_API_PATH = '/api/auth/reset-password';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
const BLOCKED_MESSAGE = 'Liên kết đã hết hạn. Vui lòng kiểm tra email mới nhất hoặc gửi lại yêu cầu.';

const createApiUrl = (path: string) => {
  const baseUrl = API_BASE_URL.endsWith('/') ? API_BASE_URL : `${API_BASE_URL}/`;
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${baseUrl}${normalizedPath}`;
};

export default function App() {
  const [isSuccess, setIsSuccess] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [token, setToken] = useState('');
  const [isTokenValid, setIsTokenValid] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    const { pathname, search } = window.location;
    const urlParams = new URLSearchParams(search);
    const tokenFromUrl = urlParams.get('token');

    if (pathname !== RESET_PAGE_PATH) {
      setError('Link không hợp lệ. Vui lòng dùng link reset từ email.');
      setToken('');
      setIsTokenValid(false);
      setIsBlocked(true);
      return;
    }

    if (!tokenFromUrl) {
      setError('Không tìm thấy token. Vui lòng sử dụng link từ email.');
      setToken('');
      setIsTokenValid(false);
      setIsBlocked(true);
      return;
    }

    setToken(tokenFromUrl);
    setIsTokenValid(true);
    setIsBlocked(false);
  }, []);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isTokenValid) {
      setError('Token không hợp lệ hoặc đã hết hạn.');
      return;
    }

    if (!token) {
      setError('Không tìm thấy token. Vui lòng sử dụng link từ email.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Mật khẩu phải có ít nhất 8 ký tự');
      return;
    }

    if (!/[a-z]/.test(newPassword)) {
      setError('Mật khẩu phải có ít nhất 1 ký tự thường');
      return;
    }

    if (!/[A-Z]/.test(newPassword)) {
      setError('Mật khẩu phải có ít nhất 1 ký tự in hoa');
      return;
    }

    if (!/\d/.test(newPassword)) {
      setError('Mật khẩu phải có ít nhất 1 số');
      return;
    }

    if (!/[^A-Za-z0-9]/.test(newPassword)) {
      setError('Mật khẩu phải có ít nhất 1 ký tự đặc biệt');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(createApiUrl(RESET_API_PATH), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          new_password: newPassword,
        }),
      });

      let data: { success?: boolean; message?: string } | null = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (data?.success === true) {
        setIsSuccess(true);
        setIsBlocked(false);
      } else {
        const apiMessage = data?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.';
        const normalizedMessage = apiMessage.toLowerCase();
        if (normalizedMessage.includes('hết hạn') || normalizedMessage.includes('không hợp lệ') || normalizedMessage.includes('token')) {
          setError(BLOCKED_MESSAGE);
          setIsBlocked(true);
        } else {
          setError(apiMessage);
          setIsBlocked(false);
        }
      }
    } catch {
      setError('Không thể kết nối đến server. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="size-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
              <KeyRound className="w-8 h-8 text-indigo-600" />
            </div>
            <h1 className="text-gray-900 mb-2">Đổi Mật Khẩu</h1>
            <p className="text-gray-600">
              {isSuccess ? 'Mật khẩu đã được đổi thành công' : 'Tạo mật khẩu mới cho tài khoản'}
            </p>
          </div>

          {!isSuccess && error && (
            <div className="text-red-600 bg-red-50 p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {!isSuccess && isTokenValid && !isBlocked && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">
                  Mật khẩu mới
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={isLoading || !isTokenValid}
                    className="w-full pl-11 pr-4 py-3 bg-gray-100 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Nhập mật khẩu mới"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 mb-2">
                  Xác nhận mật khẩu
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isLoading || !isTokenValid}
                    className="w-full pl-11 pr-4 py-3 bg-gray-100 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Nhập lại mật khẩu"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                {isLoading ? 'Đang xử lý...' : 'Đổi mật khẩu'}
              </button>
            </form>
          )}

          {isSuccess && (
            <div className="text-center space-y-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full">
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              </div>

              <div>
                <h2 className="text-gray-900 mb-2">Thành công!</h2>
                <p className="text-gray-600">
                  Mật khẩu của bạn đã được đổi thành công. Bạn có thể đăng nhập bằng mật khẩu mới.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}