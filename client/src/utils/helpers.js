export const formatDate = (dateString, type = 'display') => {
    const date = new Date(dateString);
    if (type === 'input') return date.toISOString().split('T')[0];
    return date.toLocaleDateString('en-IN');
  };