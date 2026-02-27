import { Outlet } from 'react-router-dom'
import { Layout as AntLayout } from 'antd'

const { Header, Content } = AntLayout

export function Layout() {
  return (
    <AntLayout className="min-h-screen">
      <Header className="bg-white border-b px-6 flex items-center">
        <h1 className="text-xl font-bold">智能汽车数据洞察平台</h1>
      </Header>
      <Content className="p-6">
        <Outlet />
      </Content>
    </AntLayout>
  )
}
