

export const getWalletById = (walletId, walletArray) => {
  // check if walletId was provided
  if(!walletId) {
    return null
  }

  for(const wallet of walletArray){
    if(walletId === wallet.id) {
      return wallet
    }
  }
  return null
}
