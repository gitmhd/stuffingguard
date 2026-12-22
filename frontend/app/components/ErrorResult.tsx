import { CloudOff } from "lucide-react";

function ErrorResult({ message }: { message: string }) {
  return (
    <div className="error-result mb-4 bg-amber-950/30 border border-amber-800/50 rounded-2xl p-6">
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-amber-700/30 rounded-full flex items-center justify-center mb-4">
          <CloudOff className="text-amber-400" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Check Failed</h2>
        <p className="text-text max-w-md">{message}</p>
      </div>
    </div>
  );
}

export default ErrorResult;
