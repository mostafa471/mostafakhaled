
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
        مولد الإعلانات السينمائية
      </h1>
      <p className="mt-4 text-lg text-gray-300 max-w-2xl mx-auto">
        by mostafa khaled
      </p>
    </header>
  );
};
