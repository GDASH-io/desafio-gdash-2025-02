import React from "react";
import { useNavigate } from "react-router-dom";

export const NotFound: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="w-full h-screen flex flex-col justify-center items-center gap-4">
      <h1 className="text-8xl font-bold">404</h1>
      <p className="text-xl">Página não encontrada </p>
      <a className="underline cursor-pointer" onClick={() => navigate(-1)}>
        Volte para a página anterior
      </a>
    </div>
  );
};
