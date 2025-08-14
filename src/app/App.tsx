import { Provider } from 'react-redux'
import store from './store'
import './App.css'
import HexMapGrid from '../features/hexMap/hexMapGrid'  
function App() {

  return (
    <Provider store={store}>
      <HexMapGrid />
    </Provider>
  )
}

export default App
