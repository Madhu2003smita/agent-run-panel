export function getStatusStyle(status, reason = null) {
  // Special handling for cancelled with "sufficient_data" reason
  if (status === "cancelled" && reason === "sufficient_data") {
    return {
      text: "Adequate",
      className: "bg-blue-100 text-blue-700",
      icon: "✓",
      description: "Coordinator had sufficient data",
    };
  }

  switch (status) {
    case "running":
      return {
        text: "Running",
        className: "bg-yellow-100 text-yellow-700",
        icon: "⚙",
        description: "Task in progress",
      };

    case "complete":
      return {
        text: "Complete",
        className: "bg-green-100 text-green-700",
        icon: "✓",
        description: "Task finished successfully",
      };

    case "failed":
      return {
        text: "Failed",
        className: "bg-red-100 text-red-700",
        icon: "✕",
        description: "Task encountered an error",
      };

    case "cancelled":
      return {
        text: "Cancelled",
        className: "bg-gray-200 text-gray-700",
        icon: "⊘",
        description: "Task was cancelled",
      };

    default:
      return {
        text: "Pending",
        className: "bg-gray-100 text-gray-500",
        icon: "•",
        description: "Awaiting execution",
      };
  }
}

export function getRunStatusStyle(status) {
  switch (status) {
    case "running":
      return {
        text: "Running",
        className: "bg-yellow-100 text-yellow-700",
        icon: "⚙",
      };
    case "complete":
      return {
        text: "Complete",
        className: "bg-green-100 text-green-700",
        icon: "✓",
      };
    case "failed":
      return {
        text: "Failed",
        className: "bg-red-100 text-red-700",
        icon: "✕",
      };
    default:
      return {
        text: status,
        className: "bg-gray-100 text-gray-700",
        icon: "•",
      };
  }
}