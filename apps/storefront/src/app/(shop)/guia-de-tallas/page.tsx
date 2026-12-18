import { SizeCalculator } from "@/components/SizeCalculator"

export const metadata = { title: "Guía de tallas" }

export default function FitGuide() {
  return (
    <div className="wrap page prose">
      <h1>Guía de tallas</h1>
      <p className="muted">Con dos medidas te sugerimos tu contorno y copa. Es una guía orientativa: cada modelo indica si queda justo o holgado.</p>
      <SizeCalculator />
      <h2>Brasieres: contorno</h2>
      <table>
        <thead><tr><th>Bajo busto (cm)</th><th>Contorno</th></tr></thead>
        <tbody>
          <tr><td>68 – 72</td><td>32</td></tr>
          <tr><td>73 – 77</td><td>34</td></tr>
          <tr><td>78 – 82</td><td>36</td></tr>
          <tr><td>83 – 87</td><td>38</td></tr>
        </tbody>
      </table>
      <h2>Brasieres: copa</h2>
      <table>
        <thead><tr><th>Busto menos bajo busto (cm)</th><th>Copa</th></tr></thead>
        <tbody>
          <tr><td>12 – 14</td><td>A</td></tr>
          <tr><td>14 – 16</td><td>B</td></tr>
          <tr><td>16 – 18</td><td>C</td></tr>
          <tr><td>18 – 20</td><td>D</td></tr>
          <tr><td>20 – 22</td><td>DD</td></tr>
        </tbody>
      </table>
      <h2>Bodies, pantis y pijamas</h2>
      <table>
        <thead><tr><th>Talla</th><th>Cintura (cm)</th><th>Cadera (cm)</th></tr></thead>
        <tbody>
          <tr><td>XS</td><td>58 – 62</td><td>84 – 88</td></tr>
          <tr><td>S</td><td>63 – 67</td><td>89 – 93</td></tr>
          <tr><td>M</td><td>68 – 73</td><td>94 – 99</td></tr>
          <tr><td>L</td><td>74 – 80</td><td>100 – 106</td></tr>
          <tr><td>XL</td><td>81 – 88</td><td>107 – 114</td></tr>
        </tbody>
      </table>
    </div>
  )
}
