import { useState } from 'react'
import { Flex, Splitter, Typography } from 'antd';
import type { FormProps } from 'antd';
import { Button, Space, Form, Input , Table} from 'antd';

import { message } from "antd";

type Item = { id?: number; name: string, description?: string, price: number, quantity: number, dateAdded: Date, dateModified: Date };

const layout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

const tailLayout = {
  wrapperCol: { offset: 8, span: 16 },
};


import './App.css'

function App() {
  const [form] = Form.useForm();
  
  const [checked, setchecked] = useState(false);
  const [items, setItems] = useState(new Array<Item>());
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [fetching, setFetching] = useState(false);
  const [currentItem, ____setCurrentItem] = useState<Item>({ name: '', description: '', price: 0, quantity: 0, dateAdded: new Date(), dateModified: new Date() });
  
  const [messageApi, contextHolder] = message.useMessage();

  const setCurrentItem = (item: Item) => {
    ____setCurrentItem(item);
    form.setFieldsValue(item);
  };

  const deleteItem = async (id?: number) => {
    if (!id) { refresh(); return; }

    fetch(`http://localhost:3000/items/${id}`, {
      method: 'DELETE',
    })
    .then(response => {
      if (!response.ok) {
        alert(`Error deleting item: ${response.statusText}`);
        return;
      }
    })
    .then(data => {
      alert(`Item deleted!`);
      if (currentItem.id === id) { setCurrentItem({ name: '', description: '', price: 0, quantity: 0 }); form.resetFields(); }
      refresh();
    })
    .catch((error) => {
      console.error('Error:', error);
      messageApi.error(`Error deleting item: ${error}`);
    });
  };

  const refresh = async () => {
    setFetching(true);
    const response = await fetch('http://localhost:3000/items')
    .then(response => {
      if (!response.ok) {
        alert(`Error submitting item: ${response.statusText}`);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .catch((error) => {
      console.error('Error:', error);
      alert(`Error fetching items: ${error}`);
    })
    .then(data => {
      setItems(data);
      setLastRefreshed(new Date());
      console.log(items);
    }).finally(() => { setFetching(false); });
  }

  const onFinish: FormProps<Item>['onFinish'] = (values: Item) =>{
    var qnum = Number(values.quantity);
    if (isNaN(qnum) || qnum < 0) {
      alert("Quantity must be a non-negative number.");
      return;
    }
    values.quantity = qnum;

    var pnum = Number(values.price);
    if (isNaN(pnum) || pnum < 0) {
      alert("Price must be a non-negative number.");
      return;
    }
    values.price = pnum;

    console.log(values);

    fetch('http://localhost:3000/items' + (currentItem.id ? `/${currentItem.id}` : ''), {
      method: currentItem.id ? 'PATCH' : 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(values),
    })
    .then(response => {
      if (!response.ok) {
        alert(`Error submitting item: ${response.statusText}`);
        return;
      }
      return response.json();
    })
    .then(data => {
      alert(`Item submitted!`);
      form.resetFields();
      refresh();
    })
    .catch((error) => {
      console.error('Error:', error);
      messageApi.error(`Error submitting item: ${error}`);
    });
  };
  
  const onFinishFailed: FormProps<Item>['onFinishFailed'] = (errorInfo) => {
    console.log('Failed:', errorInfo);
    alert(`Failed to submit item: ${errorInfo}`);
  };

  const onReset = () => {
    setCurrentItem({ name: '', description: '', price: 0, quantity: 0, dateAdded: new Date(), dateModified: new Date() });
    form.resetFields();
  };

  if (!checked) { refresh(); setchecked(true); }

  // type Item = { id?: number; name: string, description?: string, price: number, quantity: number };
  const columns = [
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Description',
    dataIndex: 'description',
    key: 'description',
  },
  {
    title: 'Price (USD)',
    dataIndex: 'price',
    key: 'price',
  },
  {
    title: 'Quantity',
    dataIndex: 'quantity',
    key: 'quantity',
  },
  {
    title: 'Id',
    dataIndex: 'id',
    key: 'id',
  },
  {
    title: 'Date Added',
    dataIndex: 'dateAdded',
    key: 'dateAdded',
  },
  {
    title: 'Date Modified',
    dataIndex: 'dateModified',
    key: 'dateModified',
  },
  {
    title: 'Action',
    key: 'action',
    render: (_: any, record: Item) => (
      <Space size="middle">
        <Button onClick={() => setCurrentItem(record)}>Modify</Button>
        |
        <Button onClick={() => deleteItem(record.id)}>Delete</Button>
      </Space>
    ),
  },
];

  var submitText: string;
  if (currentItem.id)
  {
    submitText = "Update Item";
  }
  else
  {
    submitText = "Create Item";
  }

  //refresh();

  var itemListText: string;
  itemListText = `There are ${items.length} items.`;

  return (
    <>
    <div style={{ height: '80vh', width: "70vw", boxSizing: 'border-box' }}>
      <Splitter style={{ boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
        <Splitter.Panel defaultSize={"25%"} >
          <div className="item-editor">
            <Typography.Title type="secondary" level={5} style={{ whiteSpace: 'nowrap' }}>
              Item Editor
            </Typography.Title>
            <br/><br/><br/>
            <Flex justify="center" align="center" style={{ height: '100%' }}>
                <Form
                  {...layout}
                  form={form}
                  name="control-hooks"
                  onFinish={onFinish}
                  onFinishFailed={onFinishFailed}
                  style={{ maxWidth: 600 }}
                >
                  <Form.Item<Item> name="name" label="Item Name" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item<Item> name="description" label="Description" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item<Item> name="price" label="Price (USD)" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item<Item> name="quantity" label="Quantity" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item {...tailLayout}>
                    <Space>
                      <Button type="primary" htmlType="submit">
                        {submitText}
                      </Button>
                      <Button htmlType="button" onClick={onReset}>
                        Reset
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
            </Flex>
          </div>
        </Splitter.Panel>
        <Splitter.Panel>
          <div className="item-list">
            <Typography.Title type="secondary" level={5} style={{ whiteSpace: 'nowrap' }}>
              {itemListText}
            </Typography.Title>
            <Flex justify="center" align="center" style={{ height: '100%' }}>
              <Table dataSource={items} columns={columns} />
            </Flex>
            
            <Button htmlType="button" onClick={refresh}>
              Refresh
            </Button>
            <br/><small>Last refreshed at { lastRefreshed.toLocaleTimeString() }</small>
            <br/><small>{ (fetching ? "Fetching..." : "") }</small>
          </div>
        </Splitter.Panel>
      </Splitter>
    </div>
    </>
  )
}

export default App
