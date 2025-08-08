import Content from "./component/content";
import "tailwindcss";
import styles from "./App.module.css"


const App: React.FC = () => {


  return (
    <div className={styles.body}>
      <div className="container mx-auto py-5 px-4 sm:px-6 md:px-8">
      <Content />
      
    </div>
    </div>
  )
}

export default App


