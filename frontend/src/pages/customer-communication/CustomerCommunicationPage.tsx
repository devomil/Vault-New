import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Mail, 
  Phone, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Settings,
  RefreshCw,
  Send,
  Edit,
  Plus,
  Calendar
} from 'lucide-react';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  type: 'order_confirmation' | 'shipping_notification' | 'delivery_confirmation' | 'return_processing' | 'customer_service' | 'marketing';
  status: 'active' | 'inactive' | 'draft';
  variables: string[];
  createdAt: string;
  updatedAt: string;
}

interface CustomerTicket {
  id: string;
  ticketNumber: string;
  customerName: string;
  customerEmail: string;
  subject: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed';
  category: 'order_issue' | 'shipping_problem' | 'product_question' | 'return_request' | 'billing_issue' | 'technical_support';
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  lastResponseAt?: string;
  responseCount: number;
}

interface ReturnRequest {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  productName: string;
  sku: string;
  quantity: number;
  reason: 'defective' | 'wrong_item' | 'not_as_described' | 'changed_mind' | 'damaged_in_shipping' | 'other';
  status: 'pending' | 'approved' | 'shipped_back' | 'received' | 'refunded' | 'rejected';
  returnLabelGenerated: boolean;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
}

interface NotificationSetting {
  id: string;
  type: 'email' | 'sms' | 'push' | 'webhook';
  event: 'order_confirmation' | 'shipping_notification' | 'delivery_confirmation' | 'return_processing' | 'customer_service' | 'marketing';
  enabled: boolean;
  template?: string;
  recipients?: string[];
  schedule?: string;
}

interface CommunicationHistory {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  type: 'email' | 'sms' | 'ticket' | 'return';
  subject: string;
  content: string;
  status: 'sent' | 'delivered' | 'failed' | 'opened' | 'clicked';
  sentAt: string;
  openedAt?: string;
  clickedAt?: string;
}

const CustomerCommunicationPage: React.FC = () => {
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [customerTickets, setCustomerTickets] = useState<CustomerTicket[]>([]);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([]);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSetting[]>([]);
  const [communicationHistory, setCommunicationHistory] = useState<CommunicationHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tickets');
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<CustomerTicket | null>(null);

  // Mock data - replace with API calls
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock email templates data
      const mockEmailTemplates: EmailTemplate[] = [
        {
          id: '1',
          name: 'Order Confirmation',
          subject: 'Your order #{order_number} has been confirmed',
          content: 'Dear {customer_name},\n\nThank you for your order! Your order #{order_number} has been confirmed and is being processed.\n\nOrder Details:\n{order_details}\n\nWe will notify you when your order ships.\n\nBest regards,\n{company_name}',
          type: 'order_confirmation',
          status: 'active',
          variables: ['customer_name', 'order_number', 'order_details', 'company_name'],
          createdAt: '2025-01-01T00:00:00Z',
          updatedAt: '2025-01-14T10:30:00Z'
        },
        {
          id: '2',
          name: 'Shipping Notification',
          subject: 'Your order #{order_number} has shipped!',
          content: 'Dear {customer_name},\n\nGreat news! Your order #{order_number} has shipped and is on its way to you.\n\nTracking Number: {tracking_number}\nCarrier: {carrier}\n\nYou can track your package here: {tracking_url}\n\nEstimated delivery: {estimated_delivery}\n\nThank you for choosing {company_name}!',
          type: 'shipping_notification',
          status: 'active',
          variables: ['customer_name', 'order_number', 'tracking_number', 'carrier', 'tracking_url', 'estimated_delivery', 'company_name'],
          createdAt: '2025-01-01T00:00:00Z',
          updatedAt: '2025-01-14T10:30:00Z'
        },
        {
          id: '3',
          name: 'Return Processing',
          subject: 'Return request #{return_number} received',
          content: 'Dear {customer_name},\n\nWe have received your return request for order #{order_number}.\n\nReturn Details:\n{return_details}\n\nReturn Label: {return_label_url}\n\nPlease ship the item back using the provided label. We will process your return once we receive the item.\n\nThank you,\n{company_name}',
          type: 'return_processing',
          status: 'active',
          variables: ['customer_name', 'return_number', 'order_number', 'return_details', 'return_label_url', 'company_name'],
          createdAt: '2025-01-01T00:00:00Z',
          updatedAt: '2025-01-14T10:30:00Z'
        }
      ];

      // Mock customer tickets data
      const mockCustomerTickets: CustomerTicket[] = [
        {
          id: '1',
          ticketNumber: 'TKT-2025-001',
          customerName: 'John Smith',
          customerEmail: 'john.smith@email.com',
          subject: 'Order not received',
          description: 'I placed an order on January 10th but haven\'t received it yet. The tracking shows it was delivered but I never got it.',
          priority: 'high',
          status: 'in_progress',
          category: 'shipping_problem',
          assignedTo: 'Sarah Johnson',
          createdAt: '2025-01-14T09:00:00Z',
          updatedAt: '2025-01-14T14:30:00Z',
          lastResponseAt: '2025-01-14T14:30:00Z',
          responseCount: 3
        },
        {
          id: '2',
          ticketNumber: 'TKT-2025-002',
          customerName: 'Sarah Johnson',
          customerEmail: 'sarah.johnson@email.com',
          subject: 'Product defective',
          description: 'The laptop I received has a broken screen. I need to return it and get a replacement.',
          priority: 'urgent',
          status: 'open',
          category: 'return_request',
          createdAt: '2025-01-14T11:30:00Z',
          updatedAt: '2025-01-14T11:30:00Z',
          responseCount: 1
        },
        {
          id: '3',
          ticketNumber: 'TKT-2025-003',
          customerName: 'Mike Davis',
          customerEmail: 'mike.davis@email.com',
          subject: 'Billing question',
          description: 'I was charged twice for the same order. Can you help me get a refund?',
          priority: 'medium',
          status: 'waiting_customer',
          category: 'billing_issue',
          assignedTo: 'John Wilson',
          createdAt: '2025-01-13T16:00:00Z',
          updatedAt: '2025-01-14T10:00:00Z',
          lastResponseAt: '2025-01-14T10:00:00Z',
          responseCount: 2
        }
      ];

      // Mock return requests data
      const mockReturnRequests: ReturnRequest[] = [
        {
          id: '1',
          orderNumber: 'ORD-2025-001',
          customerName: 'John Smith',
          customerEmail: 'john.smith@email.com',
          productName: 'Dell Latitude 5520 Laptop',
          sku: 'DELL-5520-001',
          quantity: 1,
          reason: 'defective',
          status: 'approved',
          returnLabelGenerated: true,
          trackingNumber: '794698123456',
          createdAt: '2025-01-14T09:00:00Z',
          updatedAt: '2025-01-14T14:30:00Z'
        },
        {
          id: '2',
          orderNumber: 'ORD-2025-002',
          customerName: 'Sarah Johnson',
          customerEmail: 'sarah.johnson@email.com',
          productName: 'HP EliteBook 840 G8',
          sku: 'HP-840G8-001',
          quantity: 1,
          reason: 'wrong_item',
          status: 'pending',
          returnLabelGenerated: false,
          createdAt: '2025-01-14T11:30:00Z',
          updatedAt: '2025-01-14T11:30:00Z'
        }
      ];

      // Mock notification settings data
      const mockNotificationSettings: NotificationSetting[] = [
        {
          id: '1',
          type: 'email',
          event: 'order_confirmation',
          enabled: true,
          template: 'Order Confirmation',
          recipients: ['customer']
        },
        {
          id: '2',
          type: 'email',
          event: 'shipping_notification',
          enabled: true,
          template: 'Shipping Notification',
          recipients: ['customer']
        },
        {
          id: '3',
          type: 'sms',
          event: 'delivery_confirmation',
          enabled: false,
          recipients: ['customer']
        },
        {
          id: '4',
          type: 'email',
          event: 'return_processing',
          enabled: true,
          template: 'Return Processing',
          recipients: ['customer']
        }
      ];

      // Mock communication history data
      const mockCommunicationHistory: CommunicationHistory[] = [
        {
          id: '1',
          customerId: 'cust-1',
          customerName: 'John Smith',
          customerEmail: 'john.smith@email.com',
          type: 'email',
          subject: 'Your order #ORD-2025-001 has been confirmed',
          content: 'Thank you for your order!',
          status: 'opened',
          sentAt: '2025-01-14T09:00:00Z',
          openedAt: '2025-01-14T09:15:00Z'
        },
        {
          id: '2',
          customerId: 'cust-1',
          customerName: 'John Smith',
          customerEmail: 'john.smith@email.com',
          type: 'email',
          subject: 'Your order #ORD-2025-001 has shipped!',
          content: 'Your order has shipped!',
          status: 'delivered',
          sentAt: '2025-01-14T14:00:00Z'
        },
        {
          id: '3',
          customerId: 'cust-2',
          customerName: 'Sarah Johnson',
          customerEmail: 'sarah.johnson@email.com',
          type: 'ticket',
          subject: 'Product defective',
          content: 'The laptop I received has a broken screen.',
          status: 'sent',
          sentAt: '2025-01-14T11:30:00Z'
        }
      ];

      setEmailTemplates(mockEmailTemplates);
      setCustomerTickets(mockCustomerTickets);
      setReturnRequests(mockReturnRequests);
      setNotificationSettings(mockNotificationSettings);
      setCommunicationHistory(mockCommunicationHistory);
      setLoading(false);
    };

    fetchData();
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-red-600 bg-red-100';
      case 'in_progress': return 'text-blue-600 bg-blue-100';
      case 'waiting_customer': return 'text-yellow-600 bg-yellow-100';
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'closed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getReturnStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'approved': return 'text-blue-600 bg-blue-100';
      case 'shipped_back': return 'text-purple-600 bg-purple-100';
      case 'received': return 'text-green-600 bg-green-100';
      case 'refunded': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCommunicationStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'text-blue-600 bg-blue-100';
      case 'delivered': return 'text-green-600 bg-green-100';
      case 'failed': return 'text-red-600 bg-red-100';
      case 'opened': return 'text-purple-600 bg-purple-100';
      case 'clicked': return 'text-indigo-600 bg-indigo-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const sendEmail = (templateId: string, customerEmail: string) => {
    // Mock email sending
    console.log(`Sending email template ${templateId} to ${customerEmail}`);
    // In real implementation, this would call the API to send email
  };

  const updateTicketStatus = (ticketId: string, status: string) => {
    // Mock status update
    console.log(`Updating ticket ${ticketId} status to ${status}`);
    // In real implementation, this would call the API to update ticket
  };

  const approveReturn = (returnId: string) => {
    // Mock return approval
    console.log(`Approving return ${returnId}`);
    // In real implementation, this would call the API to approve return
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900">Loading Customer Communication...</h2>
          <p className="text-gray-600">Fetching tickets and communication data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Communication</h1>
          <p className="text-gray-600">Manage customer service tickets, email templates, and communication history</p>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
            <Plus className="h-4 w-4 mr-2" />
            New Ticket
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Tickets</p>
              <p className="text-2xl font-bold text-red-600">
                {customerTickets.filter(t => t.status === 'open').length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-red-500">
              <AlertCircle className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-gray-500">Need attention</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-blue-600">
                {customerTickets.filter(t => t.status === 'in_progress').length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-blue-500">
              <Clock className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-gray-500">Being worked on</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Returns</p>
              <p className="text-2xl font-bold text-yellow-600">
                {returnRequests.filter(r => r.status === 'pending').length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-yellow-500">
              <MessageSquare className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-gray-500">Awaiting approval</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Resolved Today</p>
              <p className="text-2xl font-bold text-green-600">
                {customerTickets.filter(t => t.status === 'resolved' && 
                  new Date(t.updatedAt).toDateString() === new Date().toDateString()).length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-green-500">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-gray-500">Successfully closed</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {[
              { id: 'tickets', name: 'Customer Tickets', icon: MessageSquare },
              { id: 'returns', name: 'Return Requests', icon: RefreshCw },
              { id: 'templates', name: 'Email Templates', icon: Mail },
              { id: 'notifications', name: 'Notification Settings', icon: Settings },
              { id: 'history', name: 'Communication History', icon: Calendar }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* Customer Tickets Tab */}
          {activeTab === 'tickets' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Customer Service Tickets</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Status</option>
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Waiting Customer</option>
                    <option>Resolved</option>
                  </select>
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Priority</option>
                    <option>Urgent</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search tickets..."
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ticket
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subject
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Priority
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Assigned To
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {customerTickets.map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{ticket.ticketNumber}</div>
                          <div className="text-sm text-gray-500">{ticket.category.replace('_', ' ')}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{ticket.customerName}</div>
                          <div className="text-sm text-gray-500">{ticket.customerEmail}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{ticket.subject}</div>
                          <div className="text-sm text-gray-500">{ticket.responseCount} responses</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                            {ticket.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                            {ticket.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {ticket.assignedTo || 'Unassigned'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3">View</button>
                          <button className="text-gray-600 hover:text-gray-900">Reply</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Return Requests Tab */}
          {activeTab === 'returns' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Return Requests</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Status</option>
                    <option>Pending</option>
                    <option>Approved</option>
                    <option>Shipped Back</option>
                    <option>Received</option>
                    <option>Refunded</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search returns..."
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Return ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reason
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {returnRequests.map((returnRequest) => (
                      <tr key={returnRequest.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          #{returnRequest.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {returnRequest.orderNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{returnRequest.customerName}</div>
                          <div className="text-sm text-gray-500">{returnRequest.customerEmail}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{returnRequest.productName}</div>
                          <div className="text-sm text-gray-500">Qty: {returnRequest.quantity}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {returnRequest.reason.replace('_', ' ')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getReturnStatusColor(returnRequest.status)}`}>
                            {returnRequest.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(returnRequest.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {returnRequest.status === 'pending' && (
                            <button
                              onClick={() => approveReturn(returnRequest.id)}
                              className="text-green-600 hover:text-green-900 mr-3"
                            >
                              Approve
                            </button>
                          )}
                          <button className="text-indigo-600 hover:text-indigo-900">View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Email Templates Tab */}
          {activeTab === 'templates' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Email Templates</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="h-4 w-4 mr-2" />
                  New Template
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {emailTemplates.map((template) => (
                  <div key={template.id} className="bg-gray-50 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-medium text-gray-900">{template.name}</h4>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        template.status === 'active' ? 'text-green-600 bg-green-100' : 
                        template.status === 'inactive' ? 'text-red-600 bg-red-100' : 
                        'text-yellow-600 bg-yellow-100'
                      }`}>
                        {template.status}
                      </span>
                    </div>
                    
                    <div className="space-y-3 mb-4">
                      <div>
                        <span className="text-sm text-gray-500">Subject:</span>
                        <p className="text-sm font-medium text-gray-900">{template.subject}</p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Type:</span>
                        <p className="text-sm font-medium text-gray-900 capitalize">{template.type.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Variables:</span>
                        <p className="text-sm text-gray-900">{template.variables.join(', ')}</p>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </button>
                      <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                        <Send className="h-4 w-4 mr-1" />
                        Test
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notification Settings Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Notification Settings</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Setting
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Event
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Template
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Recipients
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {notificationSettings.map((setting) => (
                      <tr key={setting.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {setting.type === 'email' && <Mail className="h-4 w-4 mr-2 text-blue-600" />}
                            {setting.type === 'sms' && <Phone className="h-4 w-4 mr-2 text-green-600" />}
                            <span className="text-sm font-medium text-gray-900 capitalize">{setting.type}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                          {setting.event.replace('_', ' ')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            setting.enabled ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
                          }`}>
                            {setting.enabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {setting.template || 'Default'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {setting.recipients?.join(', ') || 'All'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>
                          <button className="text-gray-600 hover:text-gray-900">Test</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Communication History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Communication History</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Types</option>
                    <option>Email</option>
                    <option>SMS</option>
                    <option>Ticket</option>
                    <option>Return</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search communications..."
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subject
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sent
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Opened
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {communicationHistory.map((communication) => (
                      <tr key={communication.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{communication.customerName}</div>
                          <div className="text-sm text-gray-500">{communication.customerEmail}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {communication.type === 'email' && <Mail className="h-4 w-4 mr-2 text-blue-600" />}
                            {communication.type === 'sms' && <Phone className="h-4 w-4 mr-2 text-green-600" />}
                            {communication.type === 'ticket' && <MessageSquare className="h-4 w-4 mr-2 text-purple-600" />}
                            <span className="text-sm font-medium text-gray-900 capitalize">{communication.type}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {communication.subject}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCommunicationStatusColor(communication.status)}`}>
                            {communication.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(communication.sentAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {communication.openedAt ? new Date(communication.openedAt).toLocaleDateString() : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3">View</button>
                          <button className="text-gray-600 hover:text-gray-900">Resend</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerCommunicationPage; 