import {Card, Empty} from '@/components/card'
import {APP_NAME} from '@/lib/app'

const HomePage: React.FC = () => {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">{APP_NAME}</h1>

      <Card title="Getting started">
        <Empty>Nothing here yet. The first feature goes on this page.</Empty>
      </Card>
    </div>
  )
}

export default HomePage
