import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("ProductVerificationModule", (m) => {
  const contract = m.contract("ProductVerification");
  return { contract };
});
