export const shareNative = async (url: string) => {
  try {
    return await window.navigator.share({
      title: "Secret Messenger",
      url,
    });
  } catch (error) {
    console.error(error);
  }
};
