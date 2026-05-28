"use client";

import { useState } from "react";
import { HeaderMain } from "./components/HeaderMain";
import { PasswordsTable } from "./components/PasswordsTable";

export default function Home() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handlePasswordAdded = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div>
      <HeaderMain onPasswordAdded={handlePasswordAdded} />
      <PasswordsTable refreshTrigger={refreshTrigger} />
    </div>
  );
}
