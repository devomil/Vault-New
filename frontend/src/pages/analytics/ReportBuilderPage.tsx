import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Save, 
  Download, 
  Eye, 
  Settings, 
  Trash2,
  Move,
  BarChart3,
  PieChart,
  TrendingUp,
  FileText,
  Calendar,
  Filter,
  Search,
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  Activity,
  Target,
  Award,
  Clock,
  CheckCircle,
  AlertTriangle,
  X,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  thumbnail: string;
  components: ReportComponent[];
}

interface ReportComponent {
  id: string;
  type: 'chart' | 'metric' | 'table' | 'text';
  title: string;
  dataSource: string;
  chartType?: 'line' | 'bar' | 'doughnut' | 'pie';
  position: { x: number; y: number; width: number; height: number };
  config: any;
}

interface DataSource {
  id: string;
  name: string;
  category: string;
  description: string;
  fields: DataField[];
}

interface DataField {
  id: string;
  name: string;
  type: 'number' | 'string' | 'date' | 'boolean';
  description: string;
}

const ReportBuilderPage: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [reportComponents, setReportComponents] = useState<ReportComponent[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [selectedDataSource, setSelectedDataSource] = useState<DataSource | null>(null);
  const [showTemplates, setShowTemplates] = useState(true);
  const [showDataSources, setShowDataSources] = useState(false);
  const [showComponents, setShowComponents] = useState(false);
  const [reportName, setReportName] = useState('Custom Report');
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  // Report Templates Data
  const templatesData: ReportTemplate[] = [
    {
      id: 'sales_dashboard',
      name: 'Sales Dashboard',
      description: 'Comprehensive sales performance overview',
      category: 'Sales',
      thumbnail: '📊',
      components: [
        {
          id: 'revenue_chart',
          type: 'chart',
          title: 'Revenue Trend',
          dataSource: 'sales_data',
          chartType: 'line',
          position: { x: 0, y: 0, width: 6, height: 4 },
          config: { currency: true }
        },
        {
          id: 'sales_metrics',
          type: 'metric',
          title: 'Sales Metrics',
          dataSource: 'sales_data',
          position: { x: 6, y: 0, width: 6, height: 4 },
          config: {}
        }
      ]
    },
    {
      id: 'inventory_report',
      name: 'Inventory Report',
      description: 'Inventory levels and turnover analysis',
      category: 'Inventory',
      thumbnail: '📦',
      components: [
        {
          id: 'inventory_chart',
          type: 'chart',
          title: 'Inventory Levels',
          dataSource: 'inventory_data',
          chartType: 'bar',
          position: { x: 0, y: 0, width: 8, height: 4 },
          config: {}
        },
        {
          id: 'turnover_metric',
          type: 'metric',
          title: 'Turnover Rate',
          dataSource: 'inventory_data',
          position: { x: 8, y: 0, width: 4, height: 4 },
          config: {}
        }
      ]
    },
    {
      id: 'customer_analytics',
      name: 'Customer Analytics',
      description: 'Customer behavior and satisfaction metrics',
      category: 'Customer',
      thumbnail: '👥',
      components: [
        {
          id: 'customer_chart',
          type: 'chart',
          title: 'Customer Satisfaction',
          dataSource: 'customer_data',
          chartType: 'doughnut',
          position: { x: 0, y: 0, width: 6, height: 4 },
          config: { percentage: true }
        },
        {
          id: 'customer_table',
          type: 'table',
          title: 'Customer Data',
          dataSource: 'customer_data',
          position: { x: 6, y: 0, width: 6, height: 4 },
          config: {}
        }
      ]
    }
  ];

  // Data Sources
  const dataSourcesData: DataSource[] = [
    {
      id: 'sales_data',
      name: 'Sales Data',
      category: 'Sales',
      description: 'Revenue, orders, and sales performance metrics',
      fields: [
        { id: 'revenue', name: 'Revenue', type: 'number', description: 'Total revenue amount' },
        { id: 'orders', name: 'Orders', type: 'number', description: 'Number of orders' },
        { id: 'date', name: 'Date', type: 'date', description: 'Transaction date' },
        { id: 'product', name: 'Product', type: 'string', description: 'Product name' }
      ]
    },
    {
      id: 'inventory_data',
      name: 'Inventory Data',
      category: 'Inventory',
      description: 'Stock levels, turnover, and inventory metrics',
      fields: [
        { id: 'stock_level', name: 'Stock Level', type: 'number', description: 'Current stock quantity' },
        { id: 'turnover_rate', name: 'Turnover Rate', type: 'number', description: 'Inventory turnover rate' },
        { id: 'product_id', name: 'Product ID', type: 'string', description: 'Product identifier' },
        { id: 'last_updated', name: 'Last Updated', type: 'date', description: 'Last inventory update' }
      ]
    },
    {
      id: 'customer_data',
      name: 'Customer Data',
      category: 'Customer',
      description: 'Customer information and satisfaction metrics',
      fields: [
        { id: 'customer_id', name: 'Customer ID', type: 'string', description: 'Unique customer identifier' },
        { id: 'satisfaction_score', name: 'Satisfaction Score', type: 'number', description: 'Customer satisfaction rating' },
        { id: 'purchase_count', name: 'Purchase Count', type: 'number', description: 'Number of purchases' },
        { id: 'join_date', name: 'Join Date', type: 'date', description: 'Customer registration date' }
      ]
    }
  ];

  // Sample Chart Data
  const sampleChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Sample Data',
        data: [12, 19, 3, 5, 2, 3],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ]
  };

  useEffect(() => {
    setDataSources(dataSourcesData);
  }, []);

  const handleTemplateSelect = (template: ReportTemplate) => {
    setSelectedTemplate(template);
    setReportComponents([...template.components]);
    setReportName(template.name);
    setShowTemplates(false);
  };

  const handleAddComponent = (type: string, chartType?: string) => {
    const newComponent: ReportComponent = {
      id: `component_${Date.now()}`,
      type: type as 'chart' | 'metric' | 'table' | 'text',
      title: `New ${type}`,
      dataSource: selectedDataSource?.id || 'sales_data',
      chartType: chartType as 'line' | 'bar' | 'doughnut' | 'pie',
      position: { x: 0, y: reportComponents.length * 4, width: 6, height: 4 },
      config: {}
    };
    setReportComponents([...reportComponents, newComponent]);
  };

  const handleRemoveComponent = (componentId: string) => {
    setReportComponents(reportComponents.filter(c => c.id !== componentId));
  };

  const renderComponent = (component: ReportComponent) => {
    switch (component.type) {
      case 'chart':
        return (
          <div key={component.id} className="bg-white rounded-lg border p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">{component.title}</h3>
              <button
                onClick={() => handleRemoveComponent(component.id)}
                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            {component.chartType === 'line' && (
              <LineChart data={sampleChartData} height={200} />
            )}
            {component.chartType === 'bar' && (
              <BarChart data={sampleChartData} height={200} />
            )}
            {component.chartType === 'doughnut' && (
              <DoughnutChart data={sampleChartData} height={200} />
            )}
          </div>
        );
      
      case 'metric':
        return (
          <div key={component.id} className="bg-white rounded-lg border p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">{component.title}</h3>
              <button
                onClick={() => handleRemoveComponent(component.id)}
                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">$125,430</div>
              <div className="text-sm text-gray-500">Sample Metric</div>
            </div>
          </div>
        );
      
      case 'table':
        return (
          <div key={component.id} className="bg-white rounded-lg border p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">{component.title}</h3>
              <button
                onClick={() => handleRemoveComponent(component.id)}
                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sample Column 1
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sample Column 2
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Sample Data 1</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Sample Data 2</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-lg font-semibold text-gray-900">Report Builder</h1>
          <p className="text-sm text-gray-600">Create custom reports and dashboards</p>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto">
          {/* Templates Section */}
          <div className="p-4">
            <button
              onClick={() => setShowTemplates(!showTemplates)}
              className="flex items-center justify-between w-full text-left font-medium text-gray-900 mb-2"
            >
              <span>Report Templates</span>
              {showTemplates ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            
            {showTemplates && (
              <div className="space-y-2">
                {templatesData.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => handleTemplateSelect(template)}
                    className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{template.thumbnail}</span>
                      <div>
                        <h3 className="font-medium text-gray-900">{template.name}</h3>
                        <p className="text-sm text-gray-600">{template.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Data Sources Section */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => setShowDataSources(!showDataSources)}
              className="flex items-center justify-between w-full text-left font-medium text-gray-900 mb-2"
            >
              <span>Data Sources</span>
              {showDataSources ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            
            {showDataSources && (
              <div className="space-y-2">
                {dataSources.map((source) => (
                  <div
                    key={source.id}
                    onClick={() => setSelectedDataSource(source)}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedDataSource?.id === source.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <h3 className="font-medium text-gray-900">{source.name}</h3>
                    <p className="text-sm text-gray-600">{source.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Components Section */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => setShowComponents(!showComponents)}
              className="flex items-center justify-between w-full text-left font-medium text-gray-900 mb-2"
            >
              <span>Components</span>
              {showComponents ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            
            {showComponents && (
              <div className="space-y-2">
                <button
                  onClick={() => handleAddComponent('chart', 'line')}
                  className="w-full p-3 border border-gray-200 rounded-lg text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium">Line Chart</span>
                  </div>
                </button>
                
                <button
                  onClick={() => handleAddComponent('chart', 'bar')}
                  className="w-full p-3 border border-gray-200 rounded-lg text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-medium">Bar Chart</span>
                  </div>
                </button>
                
                <button
                  onClick={() => handleAddComponent('chart', 'doughnut')}
                  className="w-full p-3 border border-gray-200 rounded-lg text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <PieChart className="w-4 h-4 text-purple-500" />
                    <span className="text-sm font-medium">Doughnut Chart</span>
                  </div>
                </button>
                
                <button
                  onClick={() => handleAddComponent('metric')}
                  className="w-full p-3 border border-gray-200 rounded-lg text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <Target className="w-4 h-4 text-orange-500" />
                    <span className="text-sm font-medium">Metric</span>
                  </div>
                </button>
                
                <button
                  onClick={() => handleAddComponent('table')}
                  className="w-full p-3 border border-gray-200 rounded-lg text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium">Table</span>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-gray-200">
          <div className="space-y-2">
            <button className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Save className="w-4 h-4" />
              <span>Save Report</span>
            </button>
            
            <button 
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>{isPreviewMode ? 'Edit Mode' : 'Preview Mode'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <input
                type="text"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                className="text-xl font-semibold text-gray-900 bg-transparent border-none focus:outline-none focus:ring-0"
                placeholder="Report Name"
              />
              
              {selectedTemplate && (
                <span className="text-sm text-gray-500">
                  Based on: {selectedTemplate.name}
                </span>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
              
              <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
            </div>
          </div>
        </div>

        {/* Report Canvas */}
        <div className="flex-1 p-6 overflow-y-auto">
          {reportComponents.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No components added</h3>
                <p className="text-gray-600 mb-4">Select a template or add components to start building your report</p>
                <button
                  onClick={() => setShowTemplates(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mx-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Choose Template</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-4">
              {reportComponents.map((component) => (
                <div
                  key={component.id}
                  className={`col-span-${component.position.width}`}
                  style={{ gridRow: `span ${component.position.height}` }}
                >
                  {renderComponent(component)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportBuilderPage; 