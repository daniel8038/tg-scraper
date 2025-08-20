type LaunchpadType = "pump" | "bonk";

const launchpads: LaunchpadType[] = ["pump", "bonk"];
export interface CheckTokenAddressReturnType {
  isMatch: boolean;
  launchpadType: LaunchpadType;
}
export function checkTokenAddress(tokenAddress: string) {
  const launchpad = launchpads.find((suffix) =>
    tokenAddress.toLowerCase().endsWith(suffix)
  );
  return {
    isMatch: !!launchpad,
    launchpadType: launchpad || null
  };
}
