import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface FieldMapping {
  vendorField: string;
  masterField: string;
  status: 'mapped' | 'review' | 'missing' | 'error';
  description: string;
}

interface AccuracyScore {
  accuracyScore: number;
  totalFields: number;
  mappedFields: number;
  reviewFields: number;
  missingFields: number;
  errorFields: number;
}

interface Vendor {
  vendorId: string;
  vendorName: string;
  vendorType: string;
  fieldMappings: FieldMapping[];
  accuracyScore: AccuracyScore;
}

interface SampleData {
  [key: string]: any;
}

const MappingToolPage: React.FC = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [sampleData, setSampleData] = useState<SampleData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    try {
      const response = await fetch('/api/mapping/vendors');
      const result = await response.json();

      if (result.success) {
        setVendors(result.data);
        if (result.data.length > 0) {
          selectVendor(result.data[0]);
        }
      } else {
        throw new Error(result.error || 'Failed to load vendors');
      }
    } catch (err) {
      console.error('Error loading vendors:', err);
      setError(err instanceof Error ? err.message : 'Failed to load vendors');
    } finally {
      setLoading(false);
    }
  };

  const selectVendor = async (vendor: Vendor) => {
    setSelectedVendor(vendor);
    await loadSampleData(vendor.vendorId);
  };

  const loadSampleData = async (vendorId: string) => {
    try {
      const response = await fetch(`/api/mapping/vendors/${vendorId}/sample`);
      const result = await response.json();

      if (result.success) {
        setSampleData(result.data);
      } else {
        console.error('Failed to load sample data:', result.error);
      }
    } catch (err) {
      console.error('Error loading sample data:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'mapped':
        return 'bg-green-100 text-green-800';
      case 'review':
        return 'bg-yellow-100 text-yellow-800';
      case 'missing':
        return 'bg-red-100 text-red-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'mapped':
        return <CheckCircle className="w-4 h-4 inline mr-1" />;
      case 'review':
        return <Clock className="w-4 h-4 inline mr-1" />;
      default:
        return <AlertCircle className="w-4 h-4 inline mr-1" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading mapping tool...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center text-red-600">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" />
          <p>Error loading mapping tool</p>
          <p className="text-sm mt-2">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">CWR & Vendor Mapping Tool</h1>
        <p className="mt-2 text-gray-600">
          Configure field mappings between vendor data formats and the master product catalog
        </p>
      </div>

      <div className="space-y-6">
        {/* Vendor Selection */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Select Vendor</h2>
          <div className="space-y-4">
            {vendors.map((vendor) => (
              <div
                key={vendor.vendorId}
                onClick={() => selectVendor(vendor)}
                className={`
                  border-2 rounded-lg p-6 cursor-pointer transition-all
                  ${
                    selectedVendor?.vendorId === vendor.vendorId
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                  }
                `}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{vendor.vendorName}</h3>
                    <p className="text-sm text-gray-600 uppercase mt-1">{vendor.vendorType}</p>
                    <p className="text-sm text-gray-500 mt-2">
                      {vendor.accuracyScore.mappedFields}/{vendor.accuracyScore.totalFields} fields mapped
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 mb-1">Accuracy Score</p>
                    <p className={`text-3xl font-bold ${getScoreColor(vendor.accuracyScore.accuracyScore)}`}>
                      {vendor.accuracyScore.accuracyScore}%
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Field Mapping Configuration */}
        {selectedVendor && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Field Mapping Configuration</h2>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vendor Field
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Master Field
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sample Data
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {selectedVendor.fieldMappings.map((mapping, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {mapping.vendorField}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {mapping.masterField}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              mapping.status
                            )}`}
                          >
                            {getStatusIcon(mapping.status)}
                            {mapping.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                          {sampleData[mapping.vendorField] || 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">{mapping.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Sample Data Preview */}
        {selectedVendor && Object.keys(sampleData).length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3">Sample Data Preview</h3>
            <div className="bg-gray-50 rounded-lg p-4 overflow-x-auto">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap">
                {JSON.stringify(sampleData, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MappingToolPage;

