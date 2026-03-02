import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, RotateCcw, Home } from 'lucide-react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-white text-center">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-slate-800 p-8 rounded-3xl shadow-2xl border border-white/10 max-w-lg w-full"
                    >
                        <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertCircle className="w-10 h-10 text-red-500" />
                        </div>
                        <h2 className="text-3xl font-bold mb-4">Something went wrong</h2>
                        <p className="text-slate-400 mb-6 leading-relaxed">
                            The application encountered an unexpected error. This has been logged for our team to investigate.
                        </p>

                        {process.env.NODE_ENV === 'development' && (
                            <div className="bg-slate-900/50 rounded-xl p-4 text-left overflow-auto max-h-48 mb-8 font-mono text-xs text-red-300 border border-red-500/20">
                                {this.state.error && this.state.error.toString()}
                            </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={() => window.location.reload()}
                                className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold flex items-center justify-center transition-all"
                            >
                                <RotateCcw className="mr-2 w-4 h-4" />
                                Reload Page
                            </button>
                            <button
                                onClick={() => window.location.href = '/'}
                                className="flex-1 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold flex items-center justify-center transition-all"
                            >
                                <Home className="mr-2 w-4 h-4" />
                                Go Home
                            </button>
                        </div>
                    </motion.div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
