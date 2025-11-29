// MetaMask and Web3 utilities
import { ethers } from 'ethers';

declare global {
  interface Window {
    ethereum?: any;
  }
}

export const ESCROW_ABI = [{'inputs': [{'internalType': 'address', 'name': '_worker', 'type': 'address'},
                                       {'internalType': 'address', 'name': '_aiAgent', 'type': 'address'}], 
                                       'stateMutability': 'nonpayable', 'type': 'constructor'}, 
                                       {'inputs': [], 'name': 'aiAgent', 'outputs': [{'internalType': 'address', 'name': '', 'type': 'address'}], 
                                       'stateMutability': 'view', 'type': 'function'}, 
                                       {'inputs': [], 'name': 'deposit', 'outputs': [], 'stateMutability': 'payable', 'type': 'function'}, 
                                       {'inputs': [], 'name': 'employer', 'outputs': [{'internalType': 'address', 'name': '', 'type': 'address'}], 'stateMutability': 'view', 'type': 'function'}, 
                                       {'inputs': [], 'name': 'getBalance', 'outputs': [{'internalType': 'uint256', 'name': '', 'type': 'uint256'}], 'stateMutability': 'view', 'type': 'function'}, 
                                       {'inputs': [{'internalType': 'uint256', 'name': 'amount', 'type': 'uint256'}], 'name': 'release', 'outputs': [], 'stateMutability': 'nonpayable', 'type': 'function'}, 
                                       {'inputs': [], 'name': 'releasedAmount', 'outputs': [{'internalType': 'uint256', 'name': '', 'type': 'uint256'}], 'stateMutability': 'view', 'type': 'function'}, 
                                       {'inputs': [], 'name': 'totalAmount', 'outputs': [{'internalType': 'uint256', 'name': '', 'type': 'uint256'}], 'stateMutability': 'view', 'type': 'function'}, 
                                       {'inputs': [], 'name': 'worker', 'outputs': [{'internalType': 'address', 'name': '', 'type': 'address'}], 'stateMutability': 'view', 'type': 'function'}];

export const ESCROW_BYTECODE = "608060405234801561000f575f5ffd5b5060405161089d38038061089d8339818101604052810190610031919061015c565b335f5f6101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff1602179055508160015f6101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff1602179055508060025f6101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff1602179055505f600481905550505061019a565b5f5ffd5b5f73ffffffffffffffffffffffffffffffffffffffff82169050919050565b5f61012b82610102565b9050919050565b61013b81610121565b8114610145575f5ffd5b50565b5f8151905061015681610132565b92915050565b5f5f60408385031215610172576101716100fe565b5b5f61017f85828601610148565b925050602061019085828601610148565b9150509250929050565b6106f6806101a75f395ff3fe60806040526004361061007a575f3560e01c80634d547ada1161004d5780634d547ada14610124578063a6d5b7321461014e578063ae200e7914610178578063d0e30db0146101a25761007a565b806312065fe01461007e5780631a39d8ef146100a857806337bdc99b146100d257806345d30a17146100fa575b5f5ffd5b348015610089575f5ffd5b506100926101ac565b60405161009f919061044e565b60405180910390f35b3480156100b3575f5ffd5b506100bc6101b3565b6040516100c9919061044e565b60405180910390f35b3480156100dd575f5ffd5b506100f860048036038101906100f39190610495565b6101b9565b005b348015610105575f5ffd5b5061010e61031a565b60405161011b919061044e565b60405180910390f35b34801561012f575f5ffd5b50610138610320565b60405161014591906104ff565b60405180910390f35b348015610159575f5ffd5b50610162610345565b60405161016f91906104ff565b60405180910390f35b348015610183575f5ffd5b5061018c61036a565b60405161019991906104ff565b60405180910390f35b6101aa61038e565b005b5f47905090565b60035481565b60025f9054906101000a900473ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff163373ffffffffffffffffffffffffffffffffffffffff1614610248576040517f08c379a000000000000000000000000000000000000000000000000000000000815260040161023f90610572565b60405180910390fd5b6003548160045461025991906105bd565b111561029a576040517f08c379a00000000000000000000000000000000000000000000000000000000081526004016102919061063a565b60405180910390fd5b60015f9054906101000a900473ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff166108fc8290811502906040515f60405180830381858888f193505050501580156102fe573d5f5f3e3d5ffd5b508060045f82825461031091906105bd565b9250508190555050565b60045481565b60015f9054906101000a900473ffffffffffffffffffffffffffffffffffffffff1681565b60025f9054906101000a900473ffffffffffffffffffffffffffffffffffffffff1681565b5f5f9054906101000a900473ffffffffffffffffffffffffffffffffffffffff1681565b5f5f9054906101000a900473ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff163373ffffffffffffffffffffffffffffffffffffffff161461041c576040517f08c379a0000000000000000000000000000000000000000000000000000000008152600401610413906106a2565b60405180910390fd5b3460035f82825461042d91906105bd565b92505081905550565b5f819050919050565b61044881610436565b82525050565b5f6020820190506104615f83018461043f565b92915050565b5f5ffd5b61047481610436565b811461047e575f5ffd5b50565b5f8135905061048f8161046b565b92915050565b5f602082840312156104aa576104a9610467565b5b5f6104b784828501610481565b91505092915050565b5f73ffffffffffffffffffffffffffffffffffffffff82169050919050565b5f6104e9826104c0565b9050919050565b6104f9816104df565b82525050565b5f6020820190506105125f8301846104f0565b92915050565b5f82825260208201905092915050565b7f4f6e6c79204149206167656e742063616e2072656c65617365000000000000005f82015250565b5f61055c601983610518565b915061056782610528565b602082019050919050565b5f6020820190508181035f83015261058981610550565b9050919050565b7f4e487b71000000000000000000000000000000000000000000000000000000005f52601160045260245ffd5b5f6105c782610436565b91506105d283610436565b92508282019050808211156105ea576105e9610590565b5b92915050565b7f4578636565647320657363726f770000000000000000000000000000000000005f82015250565b5f610624600e83610518565b915061062f826105f0565b602082019050919050565b5f6020820190508181035f83015261065181610618565b9050919050565b7f4f6e6c7920656d706c6f7965722063616e206465706f736974000000000000005f82015250565b5f61068c601983610518565b915061069782610658565b602082019050919050565b5f6020820190508181035f8301526106b981610680565b905091905056fea26469706673582212206ce69c235c8cfe573b7e7dabda3ff9ed12a0cec84bdda2fe66f6de650dc3f55264736f6c634300081e0033";

export interface Web3Provider {
  provider: ethers.BrowserProvider;
  signer: ethers.Signer;
  address: string;
}

export const connectWallet = async (): Promise<Web3Provider> => {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
  }

  try {
    // Request account access
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    return { provider, signer, address };
  } catch (error: any) {
    throw new Error(`Failed to connect wallet: ${error.message}`);
  }
};

export const deployEscrowContract = async (
  signer: ethers.Signer,
  workerAddress: string,
  aiAgentAddress: string
): Promise<string> => {
  try {
    // Ensure we’re connected to Polygon Amoy
    const network = await signer.provider?.getNetwork();
    if (!network || Number(network.chainId) !== 80002) {
      throw new Error("Please switch to the Polygon Amoy Testnet (chainId 80002)");
    }

    // Convert addresses to checksummed form
    const worker = ethers.getAddress(workerAddress);
    const aiAgent = ethers.getAddress(aiAgentAddress);

    // Initialize factory
    const factory = new ethers.ContractFactory(ESCROW_ABI, ESCROW_BYTECODE, signer);

    console.log("Deploying Escrow contract...");

    // Deploy with only worker + aiAgent
    const contract = await factory.deploy(worker, aiAgent);

    // Wait until deployment is mined
    await contract.waitForDeployment();

    const deployedAddress = await contract.getAddress();
    console.log("Escrow Contract deployed at:", deployedAddress);

    return deployedAddress;
  } catch (error: any) {
    console.error("Deployment error:", error);
    throw new Error(`Failed to deploy contract: ${error.message}`);
  }
};

export const checkMetaMaskInstalled = (): boolean => {
  return typeof window.ethereum !== 'undefined';
};

export const getConnectedAddress = async (): Promise<string | null> => {
  if (!window.ethereum) return null;
  
  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return await signer.getAddress();
  } catch {
    return null;
  }
};
