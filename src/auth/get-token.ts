import { account } from "./get-account.js";

const baseUrl = process.env.API_URL;

if (!baseUrl) {
  throw new Error("API_URL is not set");
}

export type LoginWithWalletDto = {
  address: string;
  signature: string;
  message: string;
};

export type LoginMessageResponseDto = {
  message: string;
};

export type LoginResponseDto = {
  accessToken: string;
};

export interface IGetAuthTokenService {
  exec: () => Promise<string>;
}

export const GetAuthTokenService: IGetAuthTokenService = {
  exec: async () => {
    const loginMessageRes = await fetch(
      `${baseUrl}/login-message?address=${account.address}`
    );

    if (!loginMessageRes.ok) {
      throw new Error(`Failed to get login message: ${loginMessageRes.status} ${loginMessageRes.statusText}`);
    }

    const loginMessage: LoginMessageResponseDto = await loginMessageRes.json();

    if (!loginMessage.message) {
      throw new Error("Invalid login message response");
    }

    const signature = await account.signMessage({ message: loginMessage.message });

    const loginWithWallet: LoginWithWalletDto = {
      address: account.address,
      signature,
      message: loginMessage.message,
    };

    const loginResponseRes = await fetch(`${baseUrl}/login/wallet`, {
      method: "POST",
      body: JSON.stringify(loginWithWallet),
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!loginResponseRes.ok) {
      throw new Error(`Failed to login: ${loginResponseRes.status} ${loginResponseRes.statusText}`);
    }

    const loginResponse: LoginResponseDto = await loginResponseRes.json();

    if (!loginResponse.accessToken) {
      throw new Error("Invalid login response: missing accessToken");
    }

    return loginResponse.accessToken;
  },
};


