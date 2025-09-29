const ImageSection = ({ imageUrl }) => (
  <div className="flex w-full bg-white p-4">
    <div
      className="w-full h-auto max-h-[500px] aspect-[3/2] bg-contain bg-no-repeat bg-center rounded-xl"
      style={{ 
        backgroundImage: `url(${imageUrl})`,
        backgroundColor: '#f8fafb' // Fallback background
      }}
    />
  </div>
);

export default ImageSection;