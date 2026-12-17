import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, CreditCard as Edit, Trash2, ChevronUp, ChevronDown, Star, CheckCircle, XCircle, Clock, User, Mail } from 'lucide-react';

interface Column {
  key: string;
  label: string;
  sortable: boolean;
  width?: string;
}

interface DataTableProps {
  columns: Column[];
  data: any[];
  searchTerm: string;
  onEdit?: (item: any) => void;
  onDelete?: (item: any) => void;
  onView?: (item: any) => void;
  emptyMessage?: string;
}

const DataTable: React.FC<DataTableProps> = ({
  columns,
  data,
  searchTerm,
  onEdit,
  onDelete,
  onView,
  emptyMessage = "No se encontraron datos"
}) => {
  const [sortColumn, setSortColumn] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  const filteredData = data.filter((item) =>
    Object.values(item).some((value) =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortColumn) return 0;

    const aValue = a[sortColumn];
    const bValue = b[sortColumn];

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }

    const aString = String(aValue ?? '').toLowerCase();
    const bString = String(bValue ?? '').toLowerCase();

    return sortDirection === 'asc'
      ? aString.localeCompare(bString)
      : bString.localeCompare(aString);
  });

  const renderCellContent = (item: any, column: Column) => {
    const value = item[column.key];

    switch (column.key) {
      case 'status':
        return (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
              value === 'active' || value === 'Publicado' || value === 'succeeded'
                ? 'bg-green-100 text-green-800 border border-green-200'
                : value === 'pending' || value === 'Borrador'
                ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                : 'bg-red-100 text-red-800 border border-red-200'
            }`}
          >
            {value === 'active' && <CheckCircle className="w-3 h-3 mr-1" />}
            {value === 'pending' && <Clock className="w-3 h-3 mr-1" />}
            {(value === 'inactive' || value === 'failed') && <XCircle className="w-3 h-3 mr-1" />}
            {value === 'active' ? 'Activo' :
             value === 'Publicado' ? 'Publicado' :
             value === 'Borrador' ? 'Borrador' :
             value === 'succeeded' ? 'Exitoso' :
             value === 'pending' ? 'Pendiente' :
             value}
          </motion.span>
        );

      case 'role':
        return (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
              value === 'admin'
                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                : value === 'instructor'
                ? 'bg-[#E05A2A]/10 text-[#E05A2A] border border-[#E05A2A]/20'
                : 'bg-blue-100 text-blue-800 border border-blue-200'
            }`}
          >
            <User className="w-3 h-3 mr-1" />
            {value === 'admin' ? 'Administrador' :
             value === 'instructor' ? 'Instructor' :
             'Estudiante'}
          </motion.span>
        );

      case 'revenue':
      case 'amount':
        return (
          <span className="font-bold text-green-600">
            ${(value || 0).toLocaleString('es-MX')}
          </span>
        );

      case 'rating':
        return (
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-500 fill-current" />
            <span className="font-semibold text-gray-900">{value}</span>
          </div>
        );

      case 'email':
        return (
          <div className="flex items-center space-x-2">
            <Mail className="w-4 h-4 text-gray-400" />
            <span className="text-gray-900 font-medium">{value}</span>
          </div>
        );

      case 'name':
        return (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-[#E05A2A] to-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {value?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
            <span className="font-semibold text-gray-900">{value}</span>
          </div>
        );

      case 'lastLogin':
      case 'lastUpdated':
      case 'date':
        return (
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600 font-medium">
              {new Date(value).toLocaleDateString('es-MX')}
            </span>
          </div>
        );

      case 'actions':
        return (
          <div className="flex items-center space-x-2">
            {onView && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onView(item)}
                className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-all duration-200"
                title="Ver detalles"
              >
                <Eye className="w-4 h-4" />
              </motion.button>
            )}
            {onEdit && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onEdit(item)}
                className="p-2 text-[#E05A2A] hover:text-[#E05A2A]/80 hover:bg-orange-50 rounded-lg transition-all duration-200"
                title="Editar"
              >
                <Edit className="w-4 h-4" />
              </motion.button>
            )}
            {onDelete && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onDelete(item)}
                className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-all duration-200"
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </motion.button>
            )}
          </div>
        );

      default:
        return (
          <span className="text-gray-900 font-medium">
            {value || '-'}
          </span>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
    >
      {/* Table Header */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                {columns.map((column, index) => (
                  <motion.th
                    key={column.key}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`px-6 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider ${
                      column.sortable ? 'cursor-pointer hover:bg-gray-100 transition-colors duration-200' : ''
                    }`}
                    style={{ width: column.width }}
                    onClick={() => column.sortable && handleSort(column.key)}
                  >
                    <div className="flex items-center space-x-2">
                      <span>{column.label}</span>
                      {column.sortable && (
                        <div className="flex flex-col">
                          <ChevronUp
                            className={`w-3 h-3 transition-colors duration-200 ${
                              sortColumn === column.key && sortDirection === 'asc'
                                ? 'text-[#E05A2A]'
                                : 'text-gray-400'
                            }`}
                          />
                          <ChevronDown
                            className={`w-3 h-3 -mt-1 transition-colors duration-200 ${
                              sortColumn === column.key && sortDirection === 'desc'
                                ? 'text-[#E05A2A]'
                                : 'text-gray-400'
                            }`}
                          />
                        </div>
                      )}
                    </div>
                  </motion.th>
                ))}
              </tr>
            </thead>
          </table>
        </div>
      </div>

      {/* Table Body */}
      <div className="overflow-x-auto max-h-96 overflow-y-auto">
        <table className="w-full">
          <tbody className="divide-y divide-gray-100">
            {sortedData.map((item, index) => (
              <motion.tr
                key={item.id || index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                whileHover={{ backgroundColor: '#F9FAFB' }}
                className="hover:bg-gray-50 transition-colors duration-200"
              >
                {columns.map((column) => (
                  <td 
                    key={column.key} 
                    className="px-6 py-4 text-sm"
                    style={{ width: column.width }}
                  >
                    {renderCellContent(item, column)}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {sortedData.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center py-16"
        >
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Eye className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {emptyMessage}
          </h3>
          <p className="text-gray-600">
            {searchTerm ? 'Intenta con otros términos de búsqueda' : 'No hay información disponible'}
          </p>
        </motion.div>
      )}

      {/* Table Footer */}
      {sortedData.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-gray-50 px-6 py-3 border-t border-gray-200"
        >
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>
              Mostrando {sortedData.length} de {data.length} registros
            </span>
            {searchTerm && (
              <span className="font-medium">
                Filtrado por: "{searchTerm}"
              </span>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default DataTable;