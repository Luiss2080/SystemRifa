-- Seeder: rifa_solicitada_seeder (2 registros)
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

INSERT INTO `rifa_solicitada` (`rifaSolicitadaId`, `usuarioId`, `causaId`, `revisadoPorId`, `nombre`, `descripcion`, `precioTicket`, `cantidadTickets`, `fechaInicio`, `fechaFin`, `fechaSolicitud`, `estado`, `referenciaPago`, `observacion`, `fechaResolucion`) VALUES (1,2,5,NULL,'Rifa Solidaria Equipamiento Pediátrico','Campaña vecinal para compra de nebulizadores e insumos médicos.',20.00,100,'2026-11-14 08:49:36.975','2026-12-02 08:49:36.975','2026-11-12 08:49:37.142','REVISION',NULL,NULL,NULL),(2,7,3,1,'Campaña Vivero Escolar Chiquitano','Implementación de vivero escolar con sistema de riego por goteo.',15.00,80,'2026-11-15 08:49:36.975','2026-11-30 08:49:36.975','2026-11-12 08:49:37.142','ESPERANDO_PAGO',NULL,'Propuesta aprobada preliminarmente, esperando arancel de publicación.',NULL);
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS=1;
