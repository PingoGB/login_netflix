/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  AuthError
} from 'firebase/auth';
import { auth } from './lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!validateEmail(email)) {
      setError('Por favor, insira um email válido.');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        setSuccess(true);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        setSuccess(true);
        // Switch back to login after registration success for demonstration
        setTimeout(() => setIsLogin(true), 1500);
      }
    } catch (err) {
      const authError = err as AuthError;
      console.error(authError.code);
      
      switch (authError.code) {
        case 'auth/user-not-found':
          setError('Esta conta não existe. Verifique o email ou registre-se.');
          break;
        case 'auth/wrong-password':
          setError('Senha incorreta. Tente novamente.');
          break;
        case 'auth/invalid-credential':
          setError('Credenciais inválidas. Verifique seu email e senha.');
          break;
        case 'auth/email-already-in-use':
          setError('Este email já está em uso.');
          break;
        case 'auth/operation-not-allowed':
          setError('Erro crítico: O método de login por E-mail/Senha não está ativado no painel do Firebase.');
          break;
        default:
          setError(`Erro (${authError.code}): Não foi possível completar a ação.`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans relative overflow-x-hidden">
      {/* Elegant Dark Background Layers */}
      <div className="absolute inset-0 z-0 select-none pointer-events-none">
        <div className="absolute inset-0 bg-black" />
        <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at center, #221f1f 0%, #000 100%)' }} />
        <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.2) 60%, rgba(0, 0, 0, 0.8) 100%)' }} />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 md:px-12 py-6 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center">
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg" 
            alt="Netflix" 
            className="w-24 md:w-40"
            referrerPolicy="no-referrer"
          />
        </div>
      </header>

      {/* Login Card */}
      <main className="flex-grow flex items-center justify-center p-4 relative z-10 my-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-black/75 p-8 md:p-16 rounded-md w-full max-w-[450px] shadow-2xl flex flex-col backdrop-blur-sm border border-white/5"
        >
          <h1 className="text-white text-3xl font-bold mb-8">
            {isLogin ? 'Entrar' : 'Criar Conta'}
          </h1>

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className={`w-full bg-[#333] border-none rounded p-4 h-14 text-white placeholder-gray-500 focus:ring-2 outline-none transition-all ${
                    error && !validateEmail(email) ? 'ring-red-500' : 'focus:ring-gray-400'
                  }`}
                />
              </div>

              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Senha"
                  className={`w-full bg-[#333] border-none rounded p-4 h-14 text-white placeholder-gray-500 focus:ring-2 outline-none transition-all ${
                    error && password.length > 0 && password.length < 6 ? 'ring-red-500' : 'focus:ring-gray-400'
                  }`}
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-[#e87c03] text-white text-sm p-3 rounded flex items-start gap-3"
                >
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </motion.div>
              )}

              {success && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-green-500 bg-opacity-20 border border-green-500 p-4 rounded text-sm text-green-100 flex items-start gap-3"
                >
                  <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                  <span>
                    {isLogin ? 'Login realizado com sucesso!' : 'Conta criada com sucesso!'}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#E50914] hover:bg-[#C11119] text-white font-bold py-3 rounded mt-6 transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                isLogin ? 'Entrar' : 'Registrar'
              )}
            </button>

            <div className="flex items-center justify-between text-[#b3b3b3] text-sm py-2">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" className="form-checkbox bg-gray-500 h-4 w-4 rounded border-none mr-2 accent-gray-400" defaultChecked />
                <span className="group-hover:text-white transition-colors">Lembre-se de mim</span>
              </label>
              <a href="#" className="hover:underline">Precisa de ajuda?</a>
            </div>
          </form>

          <div className="mt-16 space-y-4">
            <div className="text-[#737373] text-base">
              {isLogin ? (
                <>
                  Novo por aqui?{' '}
                  <button 
                    onClick={() => { setIsLogin(false); setError(null); }}
                    className="text-white hover:underline font-medium"
                  >
                    Assine agora.
                  </button>
                </>
              ) : (
                <>
                  Já tem uma conta?{' '}
                  <button 
                    onClick={() => { setIsLogin(true); setError(null); }}
                    className="text-white hover:underline font-medium"
                  >
                    Entrar.
                  </button>
                </>
              )}
            </div>
            
            <p className="text-[#8c8c8c] text-[13px] leading-tight">
              Esta página é protegida pelo Google reCAPTCHA para garantir que você não é um robô.{' '}
              <a href="#" className="text-[#0071eb] hover:underline">Saiba mais.</a>
            </p>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-black bg-opacity-75 p-8 border-t border-gray-800">
        <div className="max-w-4xl mx-auto text-[#737373] text-sm">
          <p className="mb-6">Dúvidas? Ligue 0800 591 1445</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <a href="#" className="hover:underline">Perguntas frequentes</a>
            <a href="#" className="hover:underline">Central de Ajuda</a>
            <a href="#" className="hover:underline">Termos de Uso</a>
            <a href="#" className="hover:underline">Privacidade</a>
            <a href="#" className="hover:underline hidden md:block">Preferências de cookies</a>
            <a href="#" className="hover:underline hidden md:block">Informações corporativas</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
