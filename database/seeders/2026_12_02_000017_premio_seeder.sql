-- Seeder: premio_seeder (15 registros)
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;
SET NAMES utf8mb4;

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

INSERT INTO `premio` (`premioId`, `rifaId`, `ticketGanadorId`, `nombre`, `descripcion`, `valor`, `activo`, `reclamado`, `datosEntrega`) VALUES (1,1,NULL,'Bicicleta Montañera Aro 29','Cuadro de aluminio y frenos de disco.',2200.00,1,0,NULL),(2,1,NULL,'Canasta Solidaria Familiar','Productos de primera necesidad.',450.00,1,0,NULL),(3,2,NULL,'Tablet 11 pulgadas 128GB','Incluye funda protectora.',1800.00,1,0,NULL),(4,3,157,'Cafetera Espresso Automática','Entregada al ganador.',950.00,1,1,'Entregado en oficina central'),(5,4,NULL,'Smart TV 50\" 4K UHD','Resolución Ultra HD con control por voz y garantía local.',3400.00,1,0,NULL),(6,4,NULL,'Freidora de Aire Digital 6L','Panel táctil con 8 programas automáticos.',650.00,1,0,NULL),(7,4,NULL,'Kit Primeros Auxilios Familiar','Incluye tensiómetro digital y oxímetro.',280.00,1,0,NULL),(8,5,NULL,'Consola Portátil OLED 128GB','Edición especial con estuche rígido y juego incluido.',2600.00,1,0,NULL),(9,5,NULL,'Audífonos Inalámbricos Studio','Cancelación activa de ruido y estuche de carga.',520.00,1,0,NULL),(10,6,NULL,'Laptop Ultrabook 16GB RAM / 512GB SSD','Procesador de última generación, pantalla Full HD 14\".',4800.00,1,0,NULL),(11,6,NULL,'Cafetera Italiana + Set Gourmet','Incluye molinillo manual y 1kg de café de especialidad.',780.00,1,0,NULL),(12,7,NULL,'Smartphone 5G 256GB','Doble SIM liberado, cámara triple 50MP y cargador rápido.',2400.00,1,0,NULL),(13,7,NULL,'Parlante Bluetooth Outdoor IP67','Resistente al agua y polvo con 20h de batería.',490.00,1,0,NULL),(14,8,528,'Monitor Curvo 27\" 144Hz','Entregado con acta firmada.',2100.00,1,1,'Entregado a MariaSolidaria en Santa Cruz'),(15,8,539,'Teclado Mecánico RGB + Mouse','Set periféricos gamer.',580.00,1,0,NULL);
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS=1;
