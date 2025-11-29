from web3 import Web3
import solcx
import json
#from utils import settings


solcx.set_solc_version('0.8.30')
w3 = Web3(Web3.HTTPProvider("https://polygon-amoy.g.alchemy.com/v2/IgBErwXl3rKInJkXDJgTO"))

#ai_agent_address = w3.to_checksum_address(settings.AI_AGENT_WALLET_ADDRESS)

with open("/home/ratnakirti/Work/NeuraNova/backend/contracts/Escrow.sol") as f:
    escrow_source = f.read()

compiled_sol = solcx.compile_standard({
    "language": "Solidity",
    "sources": {"Escrow.sol": {"content": escrow_source}},
    "settings": {"outputSelection": {"*": {"*": ["abi", "evm.bytecode"]}}}
})

abi = compiled_sol["contracts"]["Escrow.sol"]["Escrow"]["abi"]
bytecode = compiled_sol["contracts"]["Escrow.sol"]["Escrow"]["evm"]["bytecode"]["object"]

