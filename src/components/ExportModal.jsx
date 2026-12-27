// ExportModal : popup listing export formats; each format = { id, label, icon, className, export }
const ExportModal = ({ formats, onClose }) => {
  return (
    <div
      className="exclude-from-pdf fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl p-6 min-w-[280px] flex flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold text-gray-800">export as</h2>
        <p className="text-sm text-gray-500">select a file format:</p>
        <div className="flex flex-row gap-3 w-full justify-center">
          {formats.map((format) => (
            <button
              key={format.id}
              onClick={() => {
                onClose();
                format.export();
              }}
              className={`flex flex-row items-center gap-2 ${format.className} font-bold py-2 px-5 rounded-full text-sm cursor-pointer transition-colors`}
            >
              <i className={`fa-solid ${format.icon}`}></i>
              {format.label}
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer mt-1"
        >
          cancel
        </button>
      </div>
    </div>
  );
};

export default ExportModal;
