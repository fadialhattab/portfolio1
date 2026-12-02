import { createServerFn } from "@tanstack/react-start";
import { loadPortfolioFromDrive } from "./drive.server";

export const getDrivePortfolio = createServerFn({ method: "GET" }).handler(async () => {
  return loadPortfolioFromDrive();
});